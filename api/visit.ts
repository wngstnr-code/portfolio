import { KEYS, json, redis } from './_lib';

/** Counts a visit (the OS calls this once per browser session) and returns the total. */
export async function POST() {
    const visitors = await redis.incr(KEYS.visitors);
    return json({ visitors });
}
