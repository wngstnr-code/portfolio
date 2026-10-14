import type { ReactNode } from 'react'
import { profile, projects } from '../data/profile.ts'
import { folders } from '../data/projectFolders.ts'
import { totalPrize } from '../data/timeline.ts'
import { setAdminToken } from '../guestbook.ts'
import { requestProject, requestUrl } from '../projectLink.ts'
import type { AppContext, AppId } from '../apps/registry.tsx'
import { Action, SysInfo } from './widgets.tsx'
import {
  contactText,
  experienceText,
  fileSize,
  hackathonsText,
  pad,
  pathOf,
  projectText,
  resolve,
  skillsText,
  wrap,
  type DirNode,
  type FileNode,
  type Node,
} from './fs.ts'

export type Env = {
  ctx: AppContext
  cwd: DirNode[]
  setCwd: (cwd: DirNode[]) => void
  history: () => string[]
  setColor: (code: string | null) => void
  startMail: (fromCommand?: boolean) => void
}
export type Output = ReactNode | 'clear'

export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '')
export const findProject = (query: string) => projects.find((p) => slug(p.name).startsWith(slug(query)))

export const MAIL_INTRO = `Send ${profile.name.split(' ')[0]} a message. I will email you a code first, to check the address is yours.
Type "cancel" at any prompt to stop.`

export const COMMANDS: [string, [string, string][]][] = [
  [
    'Files',
    [
      ['dir [path]', 'List a folder'],
      ['cd [path]', 'Change folder, e.g. "cd projects"'],
      ['type <file>', 'Print a file, e.g. "type about.txt"'],
      ['tree', 'Show every folder and file'],
      ['start <file>', 'Open a file or program'],
    ],
  ],
  [
    'About me',
    [
      ['whoami', 'Who is Wangsit?'],
      ['projects', 'Every project, by folder'],
      ['project <name>', 'The full story of one project, e.g. "project levra"'],
      ['skills', 'Skills and how many projects use them'],
      ['hackathons', 'Every hackathon, oldest first'],
      ['experience', 'Education and committees'],
      ['contact', 'How to reach me'],
      ['cv', 'Open my résumé'],
    ],
  ],
  [
    'Do things',
    [
      ['mail', 'Send me a message from here'],
      ['open <app>', 'Open a window, e.g. "open snake"'],
      ['iexplore [site]', 'Browse the web, e.g. "iexplore levra"'],
      ['sysinfo', 'System information'],
      ['color [xy]', 'Change colours, e.g. "color 0a". "color" resets'],
      ['history', 'Commands you typed'],
      ['sudo hire wangsit', 'You know you want to'],
      ['cls', 'Clear the screen'],
      ['exit', 'Close this window'],
    ],
  ],
]
export const COMMAND_NAMES = COMMANDS.flatMap(([, cs]) => cs.map(([c]) => c.split(' ')[0]))

const OPENABLE: Record<string, AppId> = {
  ie: 'ie',
  games: 'games',
  about: 'about',
  projects: 'projects',
  experience: 'experience',
  contact: 'contact',
  guestbook: 'guestbook',
  snake: 'snake',
  minesweeper: 'minesweeper',
  winmine: 'minesweeper',
  taskmgr: 'taskmgr',
}

// Turns every URL in a block of text into a link
export function linkify(text: string): ReactNode {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noreferrer">
        {part}
      </a>
    ) : (
      part
    ),
  )
}

const openProject = (env: Env, name: string) => {
  requestProject(name)
  env.ctx.launch('projects')
}

function dirListing(dir: DirNode, chain: DirNode[]) {
  const rows = [
    ...(chain.length > 1 ? [`${pad('.', 14)}${pad('<DIR>', 14)}${dir.date}`, `${pad('..', 14)}${pad('<DIR>', 14)}${chain[chain.length - 2].date}`] : []),
    ...dir.children.map((c) => {
      const [base, ext = ''] = c.name.split('.')
      const size = c.kind === 'dir' ? '<DIR>' : fileSize(c).toLocaleString('en-US').padStart(10)
      return `${pad(base, 9)}${pad(ext, 5)}${pad(size, 14)}${c.date}  ${c.long}`
    }),
  ]
  const files = dir.children.filter((c): c is FileNode => c.kind === 'file')
  const bytes = files.reduce((n, f) => n + fileSize(f), 0)
  return [
    ' Volume in drive C is WNGSTNR',
    ' Volume Serial Number is 1998-0914',
    ` Directory of ${pathOf(chain)}`,
    '',
    ...rows,
    `${String(files.length).padStart(9)} file(s)${bytes.toLocaleString('en-US').padStart(15)} bytes`,
    `${String(dir.children.length - files.length).padStart(9)} dir(s)        640,000 bytes free`,
  ].join('\n')
}

function treeLines(dir: DirNode, prefix = ''): string[] {
  const files = dir.children.filter((c) => c.kind === 'file')
  const dirs = dir.children.filter((c): c is DirNode => c.kind === 'dir')
  const lines = files.map((f) => `${prefix}${dirs.length ? '│' : ' '}       ${f.name}`)
  if (files.length && dirs.length) lines.push(`${prefix}│`)
  dirs.forEach((d, i) => {
    const last = i === dirs.length - 1
    lines.push(`${prefix}${last ? '└───' : '├───'}${d.name}`)
    lines.push(...treeLines(d, prefix + (last ? '    ' : '│   ')))
  })
  return lines
}

function start(env: Env, node: Node, chain: DirNode[]): Output {
  if (node.kind === 'dir') {
    env.setCwd(chain)
    return null
  }
  const o = node.open
  if (!o) return linkify(node.text())
  if (o.kind === 'app') {
    env.ctx.launch(o.id)
    return `Starting ${node.name}...`
  }
  if (o.kind === 'url') {
    window.open(o.url, '_blank', 'noopener')
    return `Opening ${node.name}...`
  }
  openProject(env, o.name)
  return `Opening ${o.name} in the Projects window...`
}

export function run(raw: string, env: Env): Output {
  const input = raw.trim()
  // "cd.." and "cd\" are valid DOS without a space
  const [cmd = '', ...args] = input.replace(/^cd(?=[.\\])/i, 'cd ').split(/\s+/)
  const arg = args.join(' ')

  switch (cmd.toLowerCase()) {
    case '':
      return null
    case 'help':
    case '?':
      return COMMANDS.map(([group, cs]) => `${group.toUpperCase()}\n${cs.map(([c, d]) => `  ${pad(c, 20)}${d}`).join('\n')}`).join('\n\n')

    /* Files */
    case 'dir':
    case 'ls': {
      const target = arg ? resolve(env.cwd, arg) : { chain: env.cwd, node: env.cwd[env.cwd.length - 1] }
      if (!target) return 'File Not Found'
      if (target.node.kind === 'file') return dirListing({ ...target.chain[target.chain.length - 1], children: [target.node] }, target.chain)
      return dirListing(target.node, target.chain)
    }
    case 'cd':
    case 'chdir': {
      if (!arg) return pathOf(env.cwd)
      const target = resolve(env.cwd, arg)
      if (!target || target.node.kind !== 'dir') return 'Invalid directory'
      env.setCwd(target.chain)
      return null
    }
    case 'type':
    case 'cat': {
      if (!arg) return 'Required parameter missing'
      const target = resolve(env.cwd, arg)
      if (!target) return 'File not found'
      if (target.node.kind === 'dir') return 'Access denied'
      return linkify(target.node.text())
    }
    case 'tree': {
      const target = arg ? resolve(env.cwd, arg) : { chain: env.cwd, node: env.cwd[env.cwd.length - 1] }
      if (!target || target.node.kind !== 'dir') return 'Invalid path'
      return ['Folder PATH listing for volume WNGSTNR', pathOf(target.chain), ...treeLines(target.node)].join('\n')
    }
    case 'start':
    case 'open': {
      if (!arg) return 'Usage: start <file>   or   open <app>'
      const app = OPENABLE[arg.toLowerCase().replace(/\.exe$/, '')]
      if (app) {
        env.ctx.launch(app)
        return `Opening ${arg}...`
      }
      const target = resolve(env.cwd, arg)
      // Not a file here, but an address: open it in Internet Explorer
      if (!target && (/^https?:\/\//i.test(arg) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(arg))) {
        requestUrl(arg)
        env.ctx.launch('ie')
        return `Opening ${arg} in Internet Explorer...`
      }
      if (!target) return `Cannot find "${arg}". Try: ${Object.keys(OPENABLE).join(', ')}, or a file from "dir"`
      return start(env, target.node, target.chain)
    }

    /* About me */
    case 'whoami':
      return [`${profile.name}`, `${profile.role} · ${profile.city}`, '', ...[...profile.intro, ...profile.about].map((p) => wrap(p) + '\n'), 'More in ABOUT.TXT, type "type about.txt".'].join('\n')
    case 'skills':
      return skillsText()
    case 'projects':
      return [
        ` Every project, by folder. Browse them with "cd projects".`,
        '',
        ...folders.flatMap((f) => [
          ` ${f.name}`,
          ...f.items.map((p) => `   ${pad(p.date, 10)}${pad(p.name, 28)}${p.awards ? '[WINNER] ' : '         '}${p.role}`),
          '',
        ]),
        ` ${projects.length} project(s). Type "project <name>" for the full story.`,
      ].join('\n')
    case 'project': {
      if (!arg) return 'Usage: project <name>   e.g. project levra'
      const p = findProject(arg)
      if (!p) return `File not found - ${arg.toUpperCase()}`
      return (
        <>
          {linkify(projectText(p))}
          {'\n\n'}
          <Action onClick={() => openProject(env, p.name)}>[ Open {p.name} in the Projects window ]</Action>
        </>
      )
    }
    case 'hackathons':
    case 'awards':
      return hackathonsText()
    case 'experience':
    case 'education':
      return experienceText()
    case 'contact':
      return linkify(contactText())
    case 'cv':
    case 'resume':
      if (!profile.resumeUrl) return 'Résumé coming soon.'
      window.open(profile.resumeUrl, '_blank', 'noopener')
      return 'Opening résumé...'
    case 'guestbook':
      env.ctx.launch('guestbook')
      return 'Opening guestbook...'

    /* Do things */
    case 'iexplore':
    case 'explorer':
      if (arg) requestUrl(arg)
      env.ctx.launch('ie')
      return arg ? `Opening ${arg} in Internet Explorer...` : 'Starting Internet Explorer...'
    case 'mail':
      env.startMail(true)
      return MAIL_INTRO
    case 'sysinfo':
    case 'neofetch':
      return <SysInfo />
    case 'color': {
      if (!arg) {
        env.setColor(null)
        return null
      }
      const [bg, fg] = arg.toUpperCase()
      if (!/^[0-9A-F]{2}$/.test(arg.toUpperCase())) return 'Usage: color <background><text>, two hex digits. Example: color 0a'
      if (bg === fg) return 'The background and text cannot be the same colour.'
      env.setColor(arg.toUpperCase())
      return null
    }
    case 'history':
      return env.history().length
        ? [...env.history()].reverse().map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n')
        : 'No commands yet.'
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
    case 'sudo':
      if (/^hire\s+wangsit$/i.test(arg)) {
        return (
          <>
            {'[sudo] password for recruiter: ********\n\n'}
            {'Checking candidate ................ OK\n'}
            {`Hackathon prizes .................. $${totalPrize.toLocaleString('en-US')}\n`}
            {`Projects shipped .................. ${projects.length}\n`}
            {'Coffee dependency ................. CRITICAL\n\n'}
            {'Permission granted. Next step: type '}
            <Action onClick={() => env.startMail()}>mail</Action>
            {' and say hi :)'}
          </>
        )
      }
      return `${input}: Permission denied. Nice try though.`
    case 'cls':
    case 'clear':
      return 'clear'
    case 'exit':
      env.ctx.close()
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
    case 'deltree':
      return 'Access denied. These bugs are load-bearing.'
    default:
      return `Bad command or file name: ${cmd}\nType "help" to see what I can do.`
  }
}

/** Names Tab can complete for the argument of a command, from the current folder */
export function completions(cwd: DirNode[], cmd: string): string[] {
  if (cmd === 'project') return projects.map((p) => slug(p.name))
  if (cmd === 'open') return Object.keys(OPENABLE)
  if (['cd', 'dir', 'ls', 'type', 'cat', 'start', 'tree'].includes(cmd))
    return cwd[cwd.length - 1].children.map((c) => (c.long.includes(' ') ? c.name : c.long).toLowerCase())
  return []
}

