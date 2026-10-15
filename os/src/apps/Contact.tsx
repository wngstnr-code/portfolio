import { useEffect, useState, type FormEvent } from 'react'
import { profile } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'
import { MailIcon, SocialIcon, type SocialKind } from '../components/icons.tsx'
import { locale, t } from '../i18n.ts'
import type { AppContext } from './registry.tsx'

const socialKind = (label: string): SocialKind =>
  label === 'GitHub' ? 'github' : label === 'LinkedIn' ? 'linkedin' : 'x'

const localTime = () =>
  new Date().toLocaleTimeString(locale, { timeZone: profile.timeZone, hour: 'numeric', minute: '2-digit' })

export default function Contact({ ctx }: { ctx: AppContext }) {
  const [copied, setCopied] = useState(false)
  const [time, setTime] = useState(localTime)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [subject, setSubject] = useState(t('Hello from your portfolio', 'Halo dari portofolio kamu'))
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
    if (!res.ok) throw new Error(data.error ?? t(`Request failed (${res.status})`, `Permintaan gagal (${res.status})`))
    return data
  }

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setStatus(null)
    try {
      await fn()
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : t('Something went wrong.', 'Terjadi kesalahan.') })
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
      setStatus({ kind: 'ok', text: t(`We sent a 6-digit code to ${email}. It expires in 10 minutes.`, `Kami mengirim kode 6 digit ke ${email}. Kode berlaku selama 10 menit.`) })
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
          <h1>{t('Contact', 'Kontak')}</h1>
          <p className="subtitle">{t('& say hello', '& sapa saya')}</p>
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

      {profile.contactIntro.map((para) => (
        <p key={para}>{para}</p>
      ))}
      <p className="local-time">
        📍 {profile.city} · {profile.timeZoneLabel} · {t(<>it's <b>{time}</b> for me right now.</>, <>sekarang jam <b>{time}</b> di tempat saya.</>)}
      </p>

      <p className="row">
        <b>Email:</b>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button type="button" className="btn" onClick={copy}>
          {copied ? t('Copied!', 'Tersalin!') : t('Copy', 'Salin')}
        </button>
      </p>

      <form className="compose" onSubmit={step === 'code' ? verify : sendCode}>
        <div className="compose-title">
          <MailIcon size={16} />
          {t('New Message', 'Pesan Baru')}
        </div>
        {step === 'sent' ? (
          <div className="compose-body compose-sent">
            <p>
              {t(
                <>
                  <b>✔ Message sent.</b> Thanks{name.trim() ? `, ${name.trim()}` : ''}! It is in my inbox now, and I will
                  reply to {email}.
                </>,
                <>
                  <b>✔ Pesan terkirim.</b> Terima kasih{name.trim() ? `, ${name.trim()}` : ''}! Pesanmu sudah masuk ke
                  inbox saya, dan saya akan membalas ke {email}.
                </>,
              )}
            </p>
            <p className="row">
              <button type="button" className="btn" onClick={() => setStep('compose')}>
                {t('Write another', 'Tulis lagi')}
              </button>
            </p>
          </div>
        ) : (
          <div className="compose-body">
            <label>
              <span>{t('To:', 'Kepada:')}</span>
              <input value={profile.email} readOnly tabIndex={-1} />
            </label>
            <label>
              <span>{t('Your email:', 'Email kamu:')}</span>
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
              <span>{t('Your name:', 'Nama kamu:')}</span>
              <input value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} readOnly={step === 'code'} placeholder={t('Optional', 'Opsional')} />
            </label>
            <label>
              <span>{t('Subject:', 'Subjek:')}</span>
              <input value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} readOnly={step === 'code'} required />
            </label>
            <textarea
              value={message}
              maxLength={4000}
              rows={7}
              onChange={(e) => setMessage(e.target.value)}
              readOnly={step === 'code'}
              placeholder={t('Write your message here…', 'Tulis pesanmu di sini…')}
              aria-label={t('Message', 'Pesan')}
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
                <span>{t('Code:', 'Kode:')}</span>
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder={t('6 digits', '6 digit')}
                  autoFocus
                  required
                />
              </label>
            )}
            {status && <p className={`gb-status ${status.kind}`}>{status.text}</p>}

            <div className="compose-actions">
              {step === 'compose' ? (
                <>
                  <span className="muted">{t('We will email you a code first, to check the address is yours.', 'Kami akan mengirim kode ke emailmu dulu, untuk memastikan alamat itu milikmu.')}</span>
                  <button type="submit" className="btn icon-btn" disabled={busy || !email.trim() || !message.trim() || !subject.trim()}>
                    <MailIcon size={16} />
                    {busy ? t('Sending…', 'Mengirim…') : t('Send code', 'Kirim kode')}
                  </button>
                </>
              ) : (
                <>
                  <span className="row">
                    <button type="button" className="btn" disabled={busy} onClick={() => sendCode()}>
                      {t('Resend code', 'Kirim ulang kode')}
                    </button>
                    <button type="button" className="btn" disabled={busy} onClick={() => { setStep('compose'); setStatus(null) }}>
                      {t('Edit message', 'Ubah pesan')}
                    </button>
                  </span>
                  <button type="submit" className="btn icon-btn" disabled={busy || code.length !== 6}>
                    <MailIcon size={16} />
                    {busy ? t('Checking…', 'Memeriksa…') : t('Verify & send', 'Verifikasi & kirim')}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </form>

      <div className="resume-box">
        <p>{t('Want the short version of me?', 'Mau versi singkat tentang saya?')}</p>
        <ResumeButton />
      </div>
      <p>
        {t('Just want to say hi? Sign the', 'Cuma mau menyapa? Tanda tangani')}{' '}
        <button type="button" className="link-btn" onClick={() => ctx.launch('guestbook')}>
          Guestbook
        </button>
        .
      </p>
    </div>
  )
}
