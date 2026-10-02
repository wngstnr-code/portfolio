import { useEffect, useState, type FormEvent } from 'react'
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

const OWNER = 'Wangsit'

export default function Guestbook() {
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [visitor, setVisitor] = useState<number | null>(null)
  const isAdmin = Boolean(adminToken())

  useEffect(() => {
    listEntries()
      .then((d) => setEntries(d.entries))
      .catch((e: Error) => setLoadError(e.message))
    visitorNumber().then(setVisitor)
  }, [])

  const replace = (entry: Entry) => setEntries((es) => es?.map((e) => (e.id === entry.id ? entry : e)) ?? null)

  return (
    <div className="guestbook">
      <SignForm onSigned={(e) => setEntries((es) => [e, ...(es ?? [])])} />

      <div className="gb-list sunken">
        {!entries && !loadError && <p className="gb-empty">Loading messages…</p>}
        {loadError && <p className="gb-empty">Could not load the guestbook: {loadError}</p>}
        {entries?.length === 0 && <p className="gb-empty">No messages yet. Be the first to sign! ✍️</p>}
        {entries?.map((e) => (
          <EntryCard
            key={e.id}
            entry={e}
            isAdmin={isAdmin}
            onChange={replace}
            onDelete={() => setEntries((es) => es?.filter((x) => x.id !== e.id) ?? null)}
          />
        ))}
      </div>

      <div className="gb-footer">
        <span>{entries ? `${entries.length} message${entries.length === 1 ? '' : 's'}` : ''}</span>
        {visitor !== null && (
          <span>
            You are visitor <span className="lcd small">#{String(visitor).padStart(6, '0')}</span>
          </span>
        )}
      </div>
    </div>
  )
}

function SignForm({ onSigned }: { onSigned: (e: Entry) => void }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [link, setLink] = useState('')
  const [sticker, setSticker] = useState(STICKERS[0])
  const [website, setWebsite] = useState('') // honeypot
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [sending, setSending] = useState(false)

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    setSending(true)
    setStatus(null)
    try {
      const { entry } = await signGuestbook({ name, message, link, sticker, website })
      if (entry) onSigned(entry)
      setMessage('')
      setStatus({ kind: 'ok', text: 'Thanks for signing! 🎉' })
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message })
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="gb-form" onSubmit={submit}>
      <fieldset>
        <legend>Sign the guestbook</legend>
        <div className="gb-row">
          <label>
            Name
            <input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} required />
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
          Message
          <textarea value={message} maxLength={LIMITS.message} onChange={(e) => setMessage(e.target.value)} rows={3} required />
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
        <div className="gb-row gb-actions">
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
          <span className="muted gb-count">
            {message.length}/{LIMITS.message}
          </span>
          <button className="btn" type="submit" disabled={sending}>
            {sending ? 'Sending…' : 'Sign'}
          </button>
        </div>
        {status && <p className={`gb-status ${status.kind}`}>{status.text}</p>}
      </fieldset>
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
          <p className="gb-reply">
            <b>↳ {OWNER} replied:</b> {entry.reply.message}
          </p>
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
