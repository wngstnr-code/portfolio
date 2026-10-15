// Client for the guestbook API (/api/guestbook and /api/visit on the same site)
import { locale, t } from './i18n.ts'

export const STICKERS = ['👋', '🔥', '🚀', '🐛', '☕', '💯', '🎉', '❤️']
export const LIMITS = { name: 40, message: 280, link: 200 }

export type Entry = {
  id: string
  name: string
  message: string
  link?: string
  sticker: string
  country?: string
  createdAt: number
  reply?: { message: string; createdAt: number }
}

const ADMIN_KEY = 'gb-admin-token'
const VISIT_KEY = 'gb-visitor-number'

// Storage can be unavailable (private mode, blocked site data), so every access is guarded
const store = {
  get: (s: Storage, k: string) => {
    try {
      return s.getItem(k)
    } catch {
      return null
    }
  },
  set: (s: Storage, k: string, v: string | null) => {
    try {
      if (v === null) s.removeItem(k)
      else s.setItem(k, v)
    } catch {
      // ignore
    }
  },
}

export const adminToken = () => store.get(localStorage, ADMIN_KEY)
export const setAdminToken = (token: string | null) => store.set(localStorage, ADMIN_KEY, token)

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = adminToken()
  const res = await fetch(path, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
      ...init.headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? t(`Request failed (${res.status})`, `Permintaan gagal (${res.status})`))
  return data as T
}

export type Page = { entries: Entry[]; nextBefore?: number }
export type FirstPage = Page & { total: number; countries: number; visitors: number }

/** The newest messages with the totals, or older ones when `before` is the createdAt of the last one shown. */
export function listEntries(): Promise<FirstPage>
export function listEntries(before: number): Promise<Page>
export function listEntries(before?: number) {
  return call<FirstPage | Page>(before ? `/api/guestbook?before=${before}` : '/api/guestbook')
}

export const signGuestbook = (input: { name: string; message: string; link: string; sticker: string; website: string }) =>
  call<{ entry: Entry }>('/api/guestbook', { method: 'POST', body: JSON.stringify(input) })

export const replyTo = (id: string, reply: string) =>
  call<{ entry: Entry }>('/api/guestbook', { method: 'PATCH', body: JSON.stringify({ id, reply }) })

export const deleteEntry = (id: string) => call<{ ok: true }>(`/api/guestbook?id=${encodeURIComponent(id)}`, { method: 'DELETE' })

/** Counts this visit once per browser session and returns this visitor's number. */
export async function visitorNumber(): Promise<number | null> {
  const seen = store.get(sessionStorage, VISIT_KEY)
  if (seen) return Number(seen)
  try {
    const { visitors } = await call<{ visitors: number }>('/api/visit', { method: 'POST' })
    store.set(sessionStorage, VISIT_KEY, String(visitors))
    return visitors
  } catch {
    return null
  }
}

/** "ID" -> 🇮🇩 */
export const flag = (country?: string) =>
  country && /^[A-Z]{2}$/.test(country)
    ? String.fromCodePoint(...[...country].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
    : ''

export function timeAgo(ms: number) {
  const s = Math.floor((Date.now() - ms) / 1000)
  if (s < 60) return t('just now', 'baru saja')
  const m = Math.floor(s / 60)
  if (m < 60) return t(`${m}m ago`, `${m} mnt lalu`)
  const h = Math.floor(m / 60)
  if (h < 24) return t(`${h}h ago`, `${h} jam lalu`)
  const d = Math.floor(h / 24)
  if (d < 30) return t(`${d}d ago`, `${d} hari lalu`)
  return new Date(ms).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })
}
