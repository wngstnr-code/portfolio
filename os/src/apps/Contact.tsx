import { useEffect, useState, type FormEvent } from 'react'
import { profile } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'
import { MailIcon, SocialIcon, type SocialKind } from '../components/icons.tsx'
import type { AppContext } from './registry.tsx'

const socialKind = (label: string): SocialKind =>
  label === 'GitHub' ? 'github' : label === 'LinkedIn' ? 'linkedin' : 'x'

const localTime = () =>
  new Date().toLocaleTimeString('en-US', { timeZone: profile.timeZone, hour: 'numeric', minute: '2-digit' })

export default function Contact({ ctx }: { ctx: AppContext }) {
  const [copied, setCopied] = useState(false)
  const [time, setTime] = useState(localTime)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('Hello from your portfolio')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('') // honeypot, stays empty for people
  // compose → the code is on its way → sent
  const [step, setStep] = useState<'compose' | 'code' | 'sent'>('compose')
  const [pendingId, setPendingId] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  // Keep the clock on the minute
  useEffect(() => {
    const id = setInterval(() => setTime(localTime()), 15_000)
    return () => clearInterval(id)
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const call = async (payload: object) => {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`)
    return data
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setStatus(null)
    try {
      await fn()
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Something went wrong.' })
    } finally {
      setBusy(false)
    }
  }

  // Step 1: email a one-time code to the visitor, to prove the address is theirs
  const sendCode = (e?: FormEvent) => {
    e?.preventDefault()
    run(async () => {
      const { id } = await call({ action: 'start', email, name, subject, message, website })
      setPendingId(id)
      setCode('')
      setStep('code')
      setStatus({ kind: 'ok', text: `We sent a 6-digit code to ${email}. It expires in 10 minutes.` })
    })
  }

  // Step 2: the right code delivers the message to my inbox
  const verify = (e: FormEvent) => {
    e.preventDefault()
    run(async () => {
      await call({ action: 'verify', id: pendingId, code })
      setStep('sent')
      setMessage('')
      setCode('')
    })
  }

  return (
    <div className="doc story">
      <div className="contact-head">
        <div>
          <h1>Contact</h1>
          <p className="subtitle">&amp; say hello</p>
        </div>
        <ul className="socials">
          {profile.links.map((l) => (
            <li key={l.url}>
              <a className="social" href={l.url} target="_blank" rel="noreferrer" title={l.label}>
                <SocialIcon kind={socialKind(l.label)} size={28} />
                <span>{l.label.split(' ')[0]}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {profile.contactIntro.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <p className="local-time">
        📍 {profile.city} · {profile.timeZoneLabel} · it's <b>{time}</b> for me right now.
      </p>

      <p className="row">
        <b>Email:</b>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button type="button" className="btn" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </p>

      <form className="compose" onSubmit={step === 'code' ? verify : sendCode}>
        <div className="compose-title">
          <MailIcon size={16} />
          New Message
        </div>
        {step === 'sent' ? (
          <div className="compose-body compose-sent">
            <p>
              <b>✔ Message sent.</b> Thanks{name.trim() ? `, ${name.trim()}` : ''}! It is in my inbox now, and I will reply to{' '}
              {email}.
            </p>
            <p className="row">
              <button type="button" className="btn" onClick={() => setStep('compose')}>
                Write another
              </button>
            </p>
          </div>
        ) : (
          <div className="compose-body">
            <label>
              <span>To:</span>
              <input value={profile.email} readOnly tabIndex={-1} />
            </label>
            <label>
              <span>Your email:</span>
              <input
                type="email"
                value={email}
                maxLength={254}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
                readOnly={step === 'code'}
                required
              />
            </label>
            <label>
              <span>Your name:</span>
              <input value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} readOnly={step === 'code'} placeholder="Optional" />
            </label>
            <label>
              <span>Subject:</span>
              <input value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} readOnly={step === 'code'} required />
            </label>
            <textarea
              value={message}
              maxLength={4000}
              rows={7}
              onChange={(e) => setMessage(e.target.value)}
              readOnly={step === 'code'}
              placeholder="Write your message here…"
              aria-label="Message"
              required
            />
            <input
              className="gb-hp"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />

            {step === 'code' && (
              <label className="compose-code">
                <span>Code:</span>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6 digits"
                  autoFocus
                  required
                />
              </label>
            )}
            {status && <p className={`gb-status ${status.kind}`}>{status.text}</p>}

            <div className="compose-actions">
              {step === 'compose' ? (
                <>
                  <span className="muted">We will email you a code first, to check the address is yours.</span>
                  <button type="submit" className="btn icon-btn" disabled={busy || !email.trim() || !message.trim() || !subject.trim()}>
                    <MailIcon size={16} />
                    {busy ? 'Sending…' : 'Send code'}
                  </button>
                </>
              ) : (
                <>
                  <span className="row">
                    <button type="button" className="btn" disabled={busy} onClick={() => sendCode()}>
                      Resend code
                    </button>
                    <button type="button" className="btn" disabled={busy} onClick={() => { setStep('compose'); setStatus(null) }}>
                      Edit message
                    </button>
                  </span>
                  <button type="submit" className="btn icon-btn" disabled={busy || code.length !== 6}>
                    <MailIcon size={16} />
                    {busy ? 'Checking…' : 'Verify & send'}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </form>

      <div className="resume-box">
        <p>Want the short version of me?</p>
        <ResumeButton />
      </div>
      <p>
        Just want to say hi? Sign the{' '}
        <button type="button" className="link-btn" onClick={() => ctx.launch('guestbook')}>
          Guestbook
        </button>
        .
      </p>
    </div>
  )
}
