import { createHash, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Resend } from 'resend';
import { clean, json, redis, visitorId } from './_lib';

// Provisioned by the Resend integration on Vercel. Mail goes out from the verified domain.
const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = `Wangsit Nursyahada <hello@${process.env.RESEND_EMAIL_DOMAIN ?? 'wngstnr.space'}>`;
const OWNER = process.env.CONTACT_TO ?? 'wangsitsada1234@gmail.com';

const CONTACT_LIMITS = { name: 80, email: 254, subject: 120, message: 4000 };
const CODE_TTL = 10 * 60; // seconds a code stays valid
const MAX_ATTEMPTS = 5;

type Pending = { email: string; name: string; subject: string; message: string; codeHash: string; attempts: number };
const pendingKey = (id: string) => `ct:pending:${id}`;
const hashCode = (id: string, code: string) => createHash('sha256').update(`${id}:${code}`).digest('hex');

// Codes are cheap to ask for, so cap them per visitor and per address
const perVisitor = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, '1 h'), prefix: 'ct:rl:ip' });
const perAddress = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(3, '1 h'), prefix: 'ct:rl:mail' });

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const escape = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
// Keeps line breaks in the message, unlike clean() which flattens whitespace
const cleanMessage = (value: unknown) =>
    typeof value === 'string' ? value.replace(/\r\n?/g, '\n').trim().slice(0, CONTACT_LIMITS.message) : '';

/** Step 1: check the message, then email a one-time code to the sender's address. */
async function start(request: Request, body: Record<string, unknown>) {
    // Honeypot: a hidden field real visitors never fill in. Pretend it worked.
    if (clean(body.website, 100)) return json({ id: randomUUID() });

    const email = clean(body.email, CONTACT_LIMITS.email).toLowerCase();
    const name = clean(body.name, CONTACT_LIMITS.name);
    const subject = clean(body.subject, CONTACT_LIMITS.subject);
    const message = cleanMessage(body.message);
    if (!isEmail(email)) return json({ error: 'Please enter a valid email address.' }, 400);
    if (!subject || !message) return json({ error: 'Subject and message are required.' }, 400);

    const addressId = createHash('sha256').update(email).digest('hex').slice(0, 32);
    const [visitor, address] = await Promise.all([perVisitor.limit(visitorId(request)), perAddress.limit(addressId)]);
    if (!visitor.success || !address.success) return json({ error: 'Too many codes requested. Try again in an hour.' }, 429);

    const id = randomUUID();
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const pending: Pending = { email, name, subject, message, codeHash: hashCode(id, code), attempts: 0 };
    await redis.set(pendingKey(id), pending, { ex: CODE_TTL });

    const { error } = await resend.emails.send({
        from: FROM,
        to: email,
        subject: `${code} is your code to message Wangsit`,
        text: `Your code is ${code}.\n\nEnter it in the Contact window on wngstnr.space to send your message. It expires in 10 minutes.\n\nIf you did not ask for this, you can ignore this email.`,
        html: `<p>Your code is</p><p style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</p><p>Enter it in the Contact window on wngstnr.space to send your message. It expires in 10 minutes.</p><p style="color:#666">If you did not ask for this, you can ignore this email.</p>`,
    });
    if (error) {
        await redis.del(pendingKey(id));
        return json({ error: 'Could not send the code. Check the address and try again.' }, 502);
    }
    return json({ id });
}

/** Step 2: check the code, then deliver the message to my inbox with Reply-To set to the sender. */
async function verify(body: Record<string, unknown>) {
    const id = clean(body.id, 64);
    const code = clean(body.code, 6);
    const pending = id ? await redis.get<Pending>(pendingKey(id)) : null;
    if (!pending) return json({ error: 'This code has expired. Ask for a new one.' }, 410);
    if (!/^\d{6}$/.test(code)) return json({ error: 'The code has 6 digits.' }, 400);

    const given = Buffer.from(hashCode(id, code));
    const expected = Buffer.from(pending.codeHash);
    if (!timingSafeEqual(given, expected)) {
        const attempts = pending.attempts + 1;
        if (attempts >= MAX_ATTEMPTS) {
            await redis.del(pendingKey(id));
            return json({ error: 'Too many wrong codes. Ask for a new one.' }, 429);
        }
        await redis.set(pendingKey(id), { ...pending, attempts }, { keepTtl: true });
        return json({ error: `That code is not right. ${MAX_ATTEMPTS - attempts} tries left.` }, 400);
    }

    const from = pending.name ? `${pending.name} <${pending.email}>` : pending.email;
    const { error } = await resend.emails.send({
        from: FROM,
        to: OWNER,
        replyTo: pending.email,
        subject: `[wngstnr.space] ${pending.subject}`,
        text: `${pending.message}\n\nFrom: ${from}\nVerified with a one-time code sent to that address.`,
        html: `<div style="white-space:pre-wrap">${escape(pending.message)}</div><hr><p style="color:#666">From: ${escape(from)}<br>Verified with a one-time code sent to that address.</p>`,
    });
    if (error) return json({ error: 'Your code is right, but the message could not be sent. Please try again.' }, 502);

    await redis.del(pendingKey(id));
    return json({ ok: true });
}

/** { action: 'start', email, name, subject, message } or { action: 'verify', id, code } */
export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid request.' }, 400);
    if (body.action === 'start') return start(request, body);
    if (body.action === 'verify') return verify(body);
    return json({ error: 'Unknown action.' }, 400);
}
