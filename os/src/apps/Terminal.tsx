import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { AppContext } from './registry.tsx'
import { COMMAND_NAMES, MAIL_INTRO, completions, run, type Env } from '../terminal/commands.tsx'
import { t } from '../i18n.ts'
import { DOS_COLORS, pathOf, root, type DirNode } from '../terminal/fs.ts'

type Line = { id: number; content: ReactNode }

// "mail" asks for each field in turn, then for the code emailed to the sender
type Mail = {
  step: 'email' | 'name' | 'subject' | 'message' | 'code'
  email: string
  name: string
  subject: string
  lines: string[]
  id?: string
}
const MAIL_PROMPTS: Record<Mail['step'], string> = {
  email: t('Your email: ', 'Email kamu: '),
  name: t('Your name (optional): ', 'Nama kamu (opsional): '),
  subject: t('Subject: ', 'Subjek: '),
  message: '> ',
  code: t('Code: ', 'Kode: '),
}

const COLOR_KEY = 'dos-color'
const readColor = () => {
  try {
    return localStorage.getItem(COLOR_KEY)
  } catch {
    return null
  }
}
const saveColor = (code: string | null) => {
  try {
    if (code) localStorage.setItem(COLOR_KEY, code)
    else localStorage.removeItem(COLOR_KEY)
  } catch {
    // ignore, the colour just won't be remembered
  }
}

async function contactApi(payload: object) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error ?? t(`Request failed (${res.status})`, `Permintaan gagal (${res.status})`)), { status: res.status })
  return data
}

const BANNER = t(
  `wngstnr [Version 4.00.2026]
(C) Wangsit Nursyahada. All rights reserved.

Type "help" to see what I can do, "dir" to look around, or "mail" to say hi.
`,
  `wngstnr [Versi 4.00.2026]
(C) Wangsit Nursyahada. Hak cipta dilindungi.

Ketik "help" untuk melihat apa yang bisa saya lakukan, "dir" untuk melihat-lihat, atau "mail" untuk menyapa.
`,
)

export default function Terminal({ ctx }: { ctx: AppContext }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, content: BANNER }])
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState<DirNode[]>([root])
  const [color, setColorState] = useState<string | null>(readColor)
  const [mail, setMail] = useState<Mail | null>(null)
  const [busy, setBusy] = useState(false)
  const history = useRef<string[]>([])
  const historyIndex = useRef(-1)
  const nextId = useRef(1)
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [lines, mail])

  // Keyboard goes to the prompt whenever this window becomes the active one, not only when it first opens
  useEffect(() => {
    if (!busy && ctx.focused) inputRef.current?.focus()
  }, [busy, ctx.focused])

  const push = (...contents: ReactNode[]) =>
    setLines((ls) => [...ls, ...contents.map((content) => ({ id: nextId.current++, content }))])

  const setColor = (code: string | null) => {
    setColorState(code)
    saveColor(code)
  }

  // From the "mail" command the intro is its output; from a link it is printed here
  const startMail = (fromCommand = false) => {
    if (!fromCommand) push(MAIL_INTRO, ' ')
    setMail({ step: 'email', email: '', name: '', subject: '', lines: [] })
  }

  const env: Env = { ctx, cwd, setCwd, history: () => history.current, setColor, startMail }
  const prompt = mail ? MAIL_PROMPTS[mail.step] : `${pathOf(cwd)}>`

  // One step of the mail conversation
  const mailStep = async (value: string, m: Mail) => {
    if (value.trim().toLowerCase() === 'cancel') {
      setMail(null)
      return push(t('Cancelled. Nothing was sent.', 'Dibatalkan. Tidak ada yang terkirim.'), ' ')
    }
    switch (m.step) {
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return push(t('That does not look like an email address. Try again.', 'Itu sepertinya bukan alamat email. Coba lagi.'))
        return setMail({ ...m, step: 'name', email: value.trim() })
      case 'name':
        return setMail({ ...m, step: 'subject', name: value.trim() })
      case 'subject':
        push(t('Write your message. End it with a line that has only a dot (.)', 'Tulis pesanmu. Akhiri dengan satu baris yang hanya berisi titik (.)'))
        return setMail({ ...m, step: 'message', subject: value.trim() || t('Hello from your portfolio', 'Halo dari portofolio kamu') })
      case 'message': {
        if (value.trim() !== '.') return setMail({ ...m, lines: [...m.lines, value] })
        if (!m.lines.join('').trim()) return push(t('The message is empty. Write something first.', 'Pesan masih kosong. Tulis sesuatu dulu.'))
        setBusy(true)
        push(t(`Sending a code to ${m.email}...`, `Mengirim kode ke ${m.email}...`))
        try {
          const { id } = await contactApi({ action: 'start', email: m.email, name: m.name, subject: m.subject, message: m.lines.join('\n') })
          push(t('Check your inbox and type the 6-digit code. It expires in 10 minutes.', 'Cek kotak masukmu dan ketik kode 6 digit. Kode berlaku 10 menit.'))
          setMail({ ...m, step: 'code', id })
        } catch (e) {
          push(`${t('Error', 'Kesalahan')}: ${(e as Error).message}`, ' ')
          setMail(null)
        } finally {
          setBusy(false)
        }
        return
      }
      case 'code': {
        setBusy(true)
        try {
          await contactApi({ action: 'verify', id: m.id, code: value.trim() })
          push(t('Message sent. Thanks, I will reply to your email soon!', 'Pesan terkirim. Terima kasih, saya akan segera membalas email kamu!'), ' ')
          setMail(null)
        } catch (e) {
          const err = e as Error & { status?: number }
          push(`${t('Error', 'Kesalahan')}: ${err.message}`)
          // An expired or used-up code can't be retried
          if (err.status === 410 || err.status === 429) {
            push(' ')
            setMail(null)
          }
        } finally {
          setBusy(false)
        }
      }
    }
  }

  const submit = () => {
    const raw = input
    setInput('')
    if (mail) {
      push(`${prompt}${mail.step === 'code' ? raw.replace(/./g, '*') : raw}`)
      mailStep(raw, mail)
      return
    }
    if (raw.trim()) history.current.unshift(raw)
    historyIndex.current = -1
    const out = run(raw, env)
    if (out === 'clear') return setLines([])
    push(`${prompt}${raw}`, ...(out === null || out === '' ? [] : [out, ' ']))
  }

  const complete = () => {
    const [cmd, ...rest] = input.split(' ')
    if (!rest.length) {
      const match = COMMAND_NAMES.find((n) => n.startsWith(cmd.toLowerCase()) && n !== cmd.toLowerCase())
      if (match) setInput(match)
      return
    }
    const partial = rest.join(' ').toLowerCase()
    const match = completions(cwd, cmd.toLowerCase()).find((n) => n.startsWith(partial) && n !== partial)
    if (match) setInput(`${cmd} ${match}`)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit()
    else if (e.key === 'c' && e.ctrlKey && mail) {
      e.preventDefault()
      setMail(null)
      push(`${prompt}^C`, t('Cancelled. Nothing was sent.', 'Dibatalkan. Tidak ada yang terkirim.'), ' ')
    } else if (mail) return
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const h = history.current
      const i = Math.max(-1, Math.min(h.length - 1, historyIndex.current + (e.key === 'ArrowUp' ? 1 : -1)))
      historyIndex.current = i
      setInput(i === -1 ? '' : h[i])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      complete()
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  const style = color ? { background: DOS_COLORS[parseInt(color[0], 16)], color: DOS_COLORS[parseInt(color[1], 16)] } : undefined

  return (
    <div className={color ? 'terminal custom' : 'terminal'} style={style} onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()}>
      {lines.map((l) => (
        <pre key={l.id}>{l.content}</pre>
      ))}
      <div className="terminal-input">
        <span>{busy ? '' : prompt}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          type={mail?.step === 'code' ? 'password' : 'text'}
          inputMode={mail?.step === 'code' ? 'numeric' : undefined}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label={mail ? MAIL_PROMPTS[mail.step] : t('Command', 'Perintah')}
        />
      </div>
      <div ref={endRef} />
    </div>
  )
}
