import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { achievements, education, profile, projects } from '../data/profile.ts'
import type { AppContext, AppId } from './registry.tsx'
import { setAdminToken } from '../guestbook.ts'

type Line = { id: number; content: ReactNode }

const PROMPT = 'C:\\WNGSTNR>'

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '')
const findProject = (query: string) => projects.find((p) => slug(p.name).startsWith(slug(query)))

const totalPrize = achievements.reduce((sum, a) => sum + (a.prizeUsd ?? 0), 0)

const OPENABLE: Record<string, AppId> = {
  about: 'about',
  projects: 'projects',
  experience: 'experience',
  contact: 'contact',
  guestbook: 'guestbook',
}

const COMMANDS: [string, string][] = [
  ['help', 'Show this list'],
  ['whoami', 'Who is Wangsit?'],
  ['skills', 'Tech stack'],
  ['projects', 'List all projects'],
  ['project <name>', 'Details of one project, e.g. "project tarkam"'],
  ['hackathons', 'Awards and prize money'],
  ['education', 'Where I study'],
  ['contact', 'How to reach me'],
  ['cv', 'Open my résumé'],
  ['open <app>', 'Open a window: about, projects, experience, contact, guestbook'],
  ['guestbook', 'Sign my guestbook'],
  ['sudo hire wangsit', 'You know you want to'],
  ['dir', 'List files'],
  ['cls', 'Clear the screen'],
  ['exit', 'Close this window'],
]

const pad = (s: string, n: number) => s + ' '.repeat(Math.max(1, n - s.length))

function run(raw: string, ctx: AppContext): ReactNode | 'clear' {
  const input = raw.trim()
  const [cmd = '', ...args] = input.split(/\s+/)
  const arg = args.join(' ')

  switch (cmd.toLowerCase()) {
    case '':
      return null
    case 'help':
    case '?':
      return (
        <>
          {'Available commands:\n\n'}
          {COMMANDS.map(([c, d]) => `  ${pad(c, 20)}${d}`).join('\n')}
        </>
      )
    case 'whoami':
      return [
        `${profile.name}`,
        `${profile.role} · ${profile.location}`,
        '',
        ...[...profile.intro, ...profile.about].map((p) => wrap(p)),
      ].join('\n')
    case 'skills':
      return profile.skills.map((s) => `  ${pad(s.group, 12)}${s.items.join(', ')}`).join('\n')
    case 'projects':
    case 'ls':
      return (
        <>
          {` Directory of ${PROMPT.slice(0, -1)}\\PROJECTS\n\n`}
          {projects
            .map((p) => `  ${pad(p.date, 10)}${pad(p.name, 28)}${p.awards ? '[WINNER] ' : '         '}${p.role}`)
            .join('\n')}
          {`\n\n  ${projects.length} project(s). Type "project <name>" for details.`}
        </>
      )
    case 'project': {
      if (!arg) return 'Usage: project <name>   e.g. project tarkam'
      const p = findProject(arg)
      if (!p) return `File not found - ${arg.toUpperCase()}`
      return (
        <>
          {`${p.name.toUpperCase()}  (${p.date})\n`}
          {`Role:   ${p.role}\n`}
          {p.event ? `Event:  ${p.event}\n` : ''}
          {p.awards ? `Awards: ${p.awards.join('; ')}\n` : ''}
          {`Stack:  ${p.stack.join(', ')}\n\n`}
          {wrap(p.summary)}
          {'\n\n'}
          {p.url && <Link href={p.url}>Live site</Link>}
          {p.url && p.repo && '   '}
          {p.repo && <Link href={p.repo}>Source code</Link>}
        </>
      )
    }
    case 'hackathons':
    case 'awards':
      return [
        ...achievements.map(
          (a) => `  ${pad(a.date, 10)}${a.title}, ${a.event}${a.prizeUsd ? `  ($${a.prizeUsd.toLocaleString('en-US')})` : ''}`,
        ),
        '',
        `  Total prize money: $${totalPrize.toLocaleString('en-US')}`,
      ].join('\n')
    case 'education':
      return `${education.school}\n${education.degree}\n${education.period} · ${education.location}`
    case 'contact':
      return (
        <>
          {'Email:     '}
          <Link href={`mailto:${profile.email}`}>{profile.email}</Link>
          {profile.links.map((l) => (
            <span key={l.url}>
              {`\n${pad(l.label + ':', 11)}`}
              <Link href={l.url}>{l.url.replace(/^https:\/\/(www\.)?/, '')}</Link>
            </span>
          ))}
        </>
      )
    case 'cv':
    case 'resume':
      if (!profile.resumeUrl) return 'Résumé coming soon.'
      window.open(profile.resumeUrl, '_blank', 'noopener')
      return 'Opening résumé...'
    case 'guestbook':
      ctx.launch('guestbook')
      return 'Opening guestbook...'
    // Owner-only: stores the guestbook admin token in this browser (not listed in help)
    case 'admin':
      if (args[0] === 'login' && args[1]) {
        setAdminToken(args[1])
        return 'Admin token saved. Reopen the Guestbook to reply to or delete messages.'
      }
      if (args[0] === 'logout') {
        setAdminToken(null)
        return 'Admin token removed from this browser.'
      }
      return 'Usage: admin login <token> | admin logout'
    case 'open': {
      const id = OPENABLE[arg.toLowerCase()]
      if (!id) return `Cannot open "${arg}". Try: ${Object.keys(OPENABLE).join(', ')}`
      ctx.launch(id)
      return `Opening ${arg}...`
    }
    case 'sudo':
      if (/^hire\s+wangsit$/i.test(arg)) {
        return (
          <>
            {'[sudo] password for recruiter: ********\n\n'}
            {'Checking candidate ................ OK\n'}
            {`Hackathon prizes .................. $${totalPrize.toLocaleString('en-US')}\n`}
            {`Projects shipped .................. ${projects.length}\n`}
            {'Coffee dependency ................. CRITICAL\n\n'}
            {'Permission granted. Next step: '}
            <Link href={`mailto:${profile.email}?subject=Let's%20work%20together`}>send Wangsit an email</Link>
            {' :)'}
          </>
        )
      }
      return `${raw.trim()}: Permission denied. Nice try though.`
    case 'dir':
      return [
        ` Volume in drive C is WNGSTNR`,
        ` Directory of C:\\WNGSTNR\n`,
        `  ABOUT    TXT         1,337  10-02-26`,
        `  PROJECTS     <DIR>          10-02-26`,
        `  CV       PDF       184,000  10-02-26`,
        `  COFFEE   EXE        14,000  10-02-26`,
        `  BUGS     LOG             0  10-02-26`,
      ].join('\n')
    case 'cls':
    case 'clear':
      return 'clear'
    case 'exit':
      ctx.close()
      return null
    case 'echo':
      return arg
    case 'date':
      return new Date().toString()
    case 'ver':
      return 'wngstnr [Version 4.00.2026]'
    case 'rm':
    case 'del':
    case 'format':
      return 'Access denied. These bugs are load-bearing.'
    default:
      return `Bad command or file name: ${cmd}\nType "help" to see what I can do.`
  }
}

function wrap(text: string, width = 72) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    if ((line + ' ' + w).trim().length > width) {
      lines.push(line)
      line = w
    } else line = (line + ' ' + w).trim()
  }
  if (line) lines.push(line)
  return lines.join('\n')
}

function Link({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

const BANNER = `wngstnr [Version 4.00.2026]
(C) Wangsit Nursyahada. All rights reserved.

Type "help" to see available commands, or try "sudo hire wangsit".
`

export default function Terminal({ ctx }: { ctx: AppContext }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, content: BANNER }])
  const [input, setInput] = useState('')
  const history = useRef<string[]>([])
  const historyIndex = useRef(-1)
  const nextId = useRef(1)
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [lines])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const push = (...contents: ReactNode[]) =>
    setLines((ls) => [...ls, ...contents.map((content) => ({ id: nextId.current++, content }))])

  const submit = () => {
    const raw = input
    setInput('')
    if (raw.trim()) history.current.unshift(raw)
    historyIndex.current = -1
    const out = run(raw, ctx)
    if (out === 'clear') return setLines([])
    push(`${PROMPT}${raw}`, ...(out === null || out === '' ? [] : [out, ' ']))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') submit()
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      const h = history.current
      const i = Math.max(-1, Math.min(h.length - 1, historyIndex.current + (e.key === 'ArrowUp' ? 1 : -1)))
      historyIndex.current = i
      setInput(i === -1 ? '' : h[i])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const names = COMMANDS.map(([c]) => c.split(' ')[0]).concat(projects.map((p) => `project ${slug(p.name)}`))
      const match = names.find((n) => n.startsWith(input.toLowerCase()) && n !== input.toLowerCase())
      if (match) setInput(match)
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  return (
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && inputRef.current?.focus()}>
      {lines.map((l) => (
        <pre key={l.id}>{l.content}</pre>
      ))}
      <div className="terminal-input">
        <span>{PROMPT}</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label="Command"
        />
      </div>
      <div ref={endRef} />
    </div>
  )
}
