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
  const [name, setName] = useState('')
  const [subject, setSubject] = useState('Hello from your portfolio')
  const [message, setMessage] = useState('')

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

  // Nothing is sent from here: the message opens in the visitor's own email app
  const send = (e: FormEvent) => {
    e.preventDefault()
    const body = name.trim() ? `${message.trim()}\n\n${name.trim()}` : message.trim()
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`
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

      <form className="compose" onSubmit={send}>
        <div className="compose-title">
          <MailIcon size={16} />
          New Message
        </div>
        <div className="compose-body">
          <label>
            <span>To:</span>
            <input value={profile.email} readOnly tabIndex={-1} />
          </label>
          <label>
            <span>Subject:</span>
            <input value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} required />
          </label>
          <label>
            <span>Your name:</span>
            <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
          </label>
          <textarea
            value={message}
            maxLength={4000}
            rows={7}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message here…"
            aria-label="Message"
            required
          />
          <div className="compose-actions">
            <span className="muted">Opens in your email app. Nothing is sent from this page.</span>
            <button type="submit" className="btn icon-btn" disabled={!message.trim() || !subject.trim()}>
              <MailIcon size={16} />
              Send
            </button>
          </div>
        </div>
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
