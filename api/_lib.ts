import { createHash, timingSafeEqual } from 'node:crypto';
import { Redis } from '@upstash/redis';

// Provisioned by the Upstash for Redis integration on Vercel
export const redis = new Redis({
    url: process.env.KV_REST_API_URL!,
    token: process.env.KV_REST_API_TOKEN!,
});

export const KEYS = {
    index: 'gb:index', // sorted set of entry ids, scored by creation time
    entry: (id: string) => `gb:entry:${id}`,
    visitors: 'gb:visitors',
    countries: 'gb:countries', // set of country codes that have signed
};

export const STICKERS = ['👋', '🔥', '🚀', '🐛', '☕', '💯', '🎉', '❤️'];
export const LIMITS = { name: 40, message: 280, link: 200 };

export type Entry = {
    id: string;
    name: string;
    message: string;
    link?: string;
    sticker: string;
    country?: string;
    createdAt: number;
    reply?: { message: string; createdAt: number };
};

export const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });

/** Visitor IP, hashed so the raw address is never stored. */
export function visitorId(request: Request) {
    // x-real-ip is set by Vercel; otherwise use the last X-Forwarded-For hop (added by the
    // nearest proxy), never the first one, which the client can send itself
    const forwarded = request.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
    const ip = request.headers.get('x-real-ip')?.trim() || forwarded || 'unknown';
    const salt = process.env.GUESTBOOK_ADMIN_TOKEN ?? 'wngstnr';
    return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
}

/** True when the request carries the owner's admin token. */
export function isAdmin(request: Request) {
    const expected = process.env.GUESTBOOK_ADMIN_TOKEN;
    const header = request.headers.get('authorization') ?? '';
    const given = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!expected || !given) return false;
    const a = Buffer.from(expected);
    const b = Buffer.from(given);
    return a.length === b.length && timingSafeEqual(a, b);
}

// Small word filter (English + Indonesian); matched on whole words, case-insensitive
const BLOCKED = [
    'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'nigger', 'faggot', 'retard',
    'anjing', 'bangsat', 'kontol', 'memek', 'ngentot', 'goblok', 'tolol', 'babi', 'bajingan', 'jancok', 'asu',
];
const blockedPattern = new RegExp(`\\b(${BLOCKED.join('|')})\\b`, 'i');
export const isOffensive = (text: string) => blockedPattern.test(text);

export const clean = (value: unknown, max: number) =>
    typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
