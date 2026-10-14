import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  LIMITS,
  STICKERS,
  adminToken,
  deleteEntry,
  flag,
  listEntries,
  replyTo,
  signGuestbook,
  timeAgo,
  visitorNumber,
  type Entry,
} from '../guestbook.ts'
import { profile } from '../data/profile.ts'

const OWNER = 'Wangsit'
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export default function Guestbook() {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [nextBefore, setNextBefore] = useState<number | undefined>()
  const [totals, setTotals] = useState<{ total: number; countries: number } | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [visitor, setVisitor] = useState<number | null>(null)
  const [signing, setSigning] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const isAdmin = Boolean(adminToken())

  const load = useCallback(() => {
    listEntries()
      .then((d) => {
        setEntries(d.entries)
        setNextBefore(d.nextBefore)
        setTotals({ total: d.total, countries: d.countries })
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [])

  useEffect(() => {
    load()
    visitorNumber().then(setVisitor)
  }, [load])

  const refresh = () => {
    setLoadError(null)
    load()
  }

  const loadMore = async () => {
    if (!nextBefore) return
    setLoadingMore(true)
    try {
      const page = await listEntries(nextBefore)
      setEntries((es) => [...(es ?? []), ...page.entries])
      setNextBefore(page.nextBefore)
    } catch (e) {
      setLoadError((e as Error).message)
    } finally {
      setLoadingMore(false)
    }
  }

  const replace = (entry: Entry) => setEntries((es) => es?.map((e) => (e.id === entry.id ? entry : e)) ?? null)

  return (
    <div className="guestbook">
      <header className="gb-head">
        <div>
          <h1>Guestbook</h1>
          <p>
            Every personal homepage in the 90s had a guestbook, so this one does too. Leave a note, a link to your own
            work, or just say hi.
          </p>
          {totals && (
            <p className="muted">
              {plural(totals.total, 'message')} · from {plural(totals.countries, 'country', 'countries')}
            </p>
          )}
        </div>
        {visitor !== null && (
          <div className="gb-counter">
            <span>You are visitor</span>
            <span className="lcd">#{String(visitor).padStart(6, '0')}</span>
          </div>
        )}
      </header>

      <div className="gb-toolbar">
        <button type="button" className="btn" onClick={() => setSigning(true)}>
          ✍️ Sign the guestbook
        </button>
        <button type="button" className="btn" onClick={refresh}>
          🔄 Refresh
        </button>
        {notice && <span className="gb-status ok">{notice}</span>}
      </div>

      <div className="gb-list sunken">
        <article className="gb-entry gb-pinned">
          <div className="gb-sticker" aria-hidden>
            📌
          </div>
          <div className="gb-body">
            <header>
              <b>{OWNER}</b> <span className="muted">· pinned</span>
            </header>
            <p>{profile.guestbookWelcome}</p>
          </div>
        </article>

        {!entries && !loadError && <p className="gb-empty">Loading messages…</p>}
        {loadError && <p className="gb-empty">Could not load the guestbook: {loadError}</p>}
        {entries?.length === 0 && <p className="gb-empty">No messages yet. Be the first to sign! ✍️</p>}
        {entries?.map((e) => (
          <EntryCard
            key={e.id}
            entry={e}
            isAdmin={isAdmin}
            onChange={replace}
            onDelete={() => {
              setEntries((es) => es?.filter((x) => x.id !== e.id) ?? null)
              setTotals((t) => t && { ...t, total: t.total - 1 })
            }}
          />
        ))}
        {nextBefore && (
          <p className="gb-more">
            <button type="button" className="btn" disabled={loadingMore} onClick={loadMore}>
              {loadingMore ? 'Loading…' : 'Load older messages'}
            </button>
          </p>
        )}
      </div>

      <div className="statusbar">
        {entries && totals ? `Showing ${entries.length} of ${plural(totals.total, 'message')}` : 'Loading…'}
      </div>

      {signing && (
        <div className="dialog-backdrop" onKeyDown={(e) => e.key === 'Escape' && setSigning(false)}>
          <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="gb-sign-title">
            <div className="dialog-title">
              <span id="gb-sign-title">Sign the Guestbook</span>
              <span className="controls">
                <button type="button" className="ctl-close" aria-label="Close" onClick={() => setSigning(false)} />
              </span>
            </div>
            <SignForm
              onCancel={() => setSigning(false)}
              onSigned={(entry) => {
                setEntries((es) => [entry, ...(es ?? [])])
                setTotals((t) => t && { ...t, total: t.total + 1 })
                setSigning(false)
                setNotice('Thanks for signing! 🎉')
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function SignForm({ onSigned, onCancel }: { onSigned: (e: Entry) => void; onCancel: () => void }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [link, setLink] = useState('')
  const [sticker, setSticker] = useState(STICKERS[0])
  const [website, setWebsite] = useState('') // honeypot
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setSending(true)
    setError(null)
    try {
      const { entry } = await signGuestbook({ name, message, link, sticker, website })
      if (entry) onSigned(entry)
      else onCancel()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="gb-form dialog-body" onSubmit={submit}>
      <div className="gb-row">
        <label>
          Name
          <input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </label>
        <label>
          <span>
            Link <span className="muted">(optional)</span>
          </span>
          <input
            value={link}
            maxLength={LIMITS.link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://github.com/you"
            inputMode="url"
          />
        </label>
      </div>
      <label>
        <span>
          Message{' '}
          <span className="muted gb-count">
            ({message.length}/{LIMITS.message})
          </span>
        </span>
        <textarea value={message} maxLength={LIMITS.message} onChange={(e) => setMessage(e.target.value)} rows={4} required />
      </label>
      {/* Hidden from people, tempting for bots */}
      <input
        className="gb-hp"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        name="website"
      />
      <div>
        <span className="gb-label">Pick a sticker</span>
        <div className="gb-stickers" role="radiogroup" aria-label="Sticker">
          {STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={s === sticker}
              className={s === sticker ? 'pressed' : ''}
              onClick={() => setSticker(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="gb-status error">{error}</p>}
      <div className="dialog-actions">
        <button className="btn" type="submit" disabled={sending}>
          {sending ? 'Signing…' : 'Sign'}
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function EntryCard({
  entry,
  isAdmin,
  onChange,
  onDelete,
}: {
  entry: Entry
  isAdmin: boolean
  onChange: (e: Entry) => void
  onDelete: () => void
}) {
  const [replying, setReplying] = useState(false)
  const [draft, setDraft] = useState(entry.reply?.message ?? '')
  const [error, setError] = useState<string | null>(null)

  const run = async (fn: () => Promise<void>) => {
    setError(null)
    try {
      await fn()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <article className="gb-entry">
      <div className="gb-sticker" aria-hidden>
        {entry.sticker}
      </div>
      <div className="gb-body">
        <header>
          {entry.link ? (
            <a href={entry.link} target="_blank" rel="noreferrer nofollow ugc">
              <b>{entry.name}</b>
            </a>
          ) : (
            <b>{entry.name}</b>
          )}
          {entry.country && <span title={entry.country}> {flag(entry.country)}</span>}
          <span className="muted"> · {timeAgo(entry.createdAt)}</span>
        </header>
        <p>{entry.message}</p>
        {entry.reply && !replying && (
          <div className="gb-reply">
            <header>
              <b>↳ {OWNER} replied</b>
              <span className="muted"> · {timeAgo(entry.reply.createdAt)}</span>
            </header>
            <p>{entry.reply.message}</p>
          </div>
        )}
        {isAdmin && replying && (
          <div className="gb-reply-form">
            <textarea value={draft} maxLength={LIMITS.message} rows={2} onChange={(e) => setDraft(e.target.value)} />
            <button
              className="btn"
              onClick={() =>
                run(async () => {
                  const { entry: updated } = await replyTo(entry.id, draft)
                  onChange(updated)
                  setReplying(false)
                })
              }
            >
              Save reply
            </button>
            <button className="btn" onClick={() => setReplying(false)}>
              Cancel
            </button>
          </div>
        )}
        {isAdmin && !replying && (
          <div className="gb-admin">
            <button className="btn" onClick={() => setReplying(true)}>
              {entry.reply ? 'Edit reply' : 'Reply'}
            </button>
            <button
              className="btn"
              onClick={() =>
                run(async () => {
                  await deleteEntry(entry.id)
                  onDelete()
                })
              }
            >
              Delete
            </button>
          </div>
        )}
        {error && <p className="gb-status error">{error}</p>}
      </div>
    </article>
  )
}
