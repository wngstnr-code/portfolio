import { randomUUID } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { KEYS, LIMITS, STICKERS, clean, isAdmin, isOffensive, json, redis, visitorId, type Entry } from './_lib';

const PAGE = 20;

// At most 3 messages per visitor per hour
const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '1 h'),
    prefix: 'gb:rl',
});

async function load(ids: string[]): Promise<Entry[]> {
    if (!ids.length) return [];
    const entries = await redis.mget<(Entry | null)[]>(...ids.map(KEYS.entry));
    return entries.filter((e): e is Entry => Boolean(e));
}

/** Countries that have signed. Older entries predate the set, so it is filled once from them. */
async function countryCount(total: number): Promise<number> {
    const count = await redis.scard(KEYS.countries);
    if (count > 0 || total === 0) return count;
    const all = await load(await redis.zrange<string[]>(KEYS.index, 0, -1));
    const codes = [...new Set(all.map((e) => e.country).filter((c): c is string => Boolean(c)))];
    if (!codes.length) return 0;
    await redis.sadd(KEYS.countries, codes[0], ...codes.slice(1));
    return codes.length;
}

/** One page of messages, newest first. ?before=<createdAt> continues after the last one shown. */
export async function GET(request: Request) {
    const before = Number(new URL(request.url).searchParams.get('before'));
    const max: `(${number}` | '+inf' = Number.isFinite(before) && before > 0 ? `(${before}` : '+inf';
    const ids = await redis.zrange<string[]>(KEYS.index, max, '-inf', { byScore: true, rev: true, offset: 0, count: PAGE });
    const entries = await load(ids);
    const nextBefore = ids.length === PAGE ? entries[entries.length - 1]?.createdAt : undefined;

    // The totals only matter for the first page
    if (max !== '+inf') return json({ entries, nextBefore });
    const total = await redis.zcard(KEYS.index);
    const [visitors, countries] = await Promise.all([redis.get<number>(KEYS.visitors), countryCount(total)]);
    return json({ entries, nextBefore, total, countries, visitors: visitors ?? 0 });
}

/** Sign the guestbook. Messages are published immediately. */
export async function POST(request: Request) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid request.' }, 400);

    // Honeypot: a hidden field real visitors never fill in
    if (clean(body.website, 100)) return json({ ok: true });

    const name = clean(body.name, LIMITS.name);
    const message = clean(body.message, LIMITS.message);
    const link = clean(body.link, LIMITS.link);
    const sticker = STICKERS.includes(body.sticker) ? body.sticker : STICKERS[0];
    // Two-letter code only, so a forged header can't store arbitrary text
    const country = request.headers.get('x-vercel-ip-country')?.toUpperCase();

    if (!name || !message) return json({ error: 'Name and message are required.' }, 400);
    if (link && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(link)) return json({ error: 'Link must start with http:// or https://' }, 400);
    if (isOffensive(`${name} ${message}`)) return json({ error: 'Please keep it friendly.' }, 400);

    const { success } = await ratelimit.limit(visitorId(request));
    if (!success) return json({ error: 'You have signed a lot already. Try again in an hour.' }, 429);

    const entry: Entry = {
        id: randomUUID(),
        name,
        message,
        sticker,
        createdAt: Date.now(),
        ...(link && { link }),
        ...(country && /^[A-Z]{2}$/.test(country) && { country }),
    };
    await redis.set(KEYS.entry(entry.id), entry);
    await redis.zadd(KEYS.index, { score: entry.createdAt, member: entry.id });
    if (entry.country) await redis.sadd(KEYS.countries, entry.country);
    return json({ entry }, 201);
}

/** Owner only: reply to a message ({ id, reply }) or clear the reply (empty reply). */
export async function PATCH(request: Request) {
    if (!isAdmin(request)) return json({ error: 'Not allowed.' }, 401);
    const body = await request.json().catch(() => null);
    const id = clean(body?.id, 64);
    const entry = id ? await redis.get<Entry>(KEYS.entry(id)) : null;
    if (!entry) return json({ error: 'Message not found.' }, 404);

    const reply = clean(body?.reply, LIMITS.message);
    const updated: Entry = { ...entry, reply: reply ? { message: reply, createdAt: Date.now() } : undefined };
    await redis.set(KEYS.entry(id), updated);
    return json({ entry: updated });
}

/** Owner only: delete a message (?id=...). */
export async function DELETE(request: Request) {
    if (!isAdmin(request)) return json({ error: 'Not allowed.' }, 401);
    const id = clean(new URL(request.url).searchParams.get('id'), 64);
    if (!id) return json({ error: 'Missing id.' }, 400);
    await Promise.all([redis.del(KEYS.entry(id)), redis.zrem(KEYS.index, id)]);
    return json({ ok: true });
}
