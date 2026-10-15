import type { ReactNode } from 'react'
import { profile, projects } from '../data/profile.ts'
import { folders } from '../data/projectFolders.ts'
import { totalPrize } from '../data/timeline.ts'
import { locale, localDate, t } from '../i18n.ts'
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

export const MAIL_INTRO = t(
  `Send ${profile.name.split(' ')[0]} a message. I will email you a code first, to check the address is yours.
Type "cancel" at any prompt to stop.`,
  `Kirim pesan ke ${profile.name.split(' ')[0]}. Saya akan mengirim kode ke emailmu dulu untuk memastikan alamat itu milikmu.
Ketik "cancel" di prompt mana pun untuk berhenti.`,
)

export const COMMANDS: [string, [string, string][]][] = [
  [
    t('Files', 'Berkas'),
    [
      ['dir [path]', t('List a folder', 'Tampilkan isi folder')],
      ['cd [path]', t('Change folder, e.g. "cd projects"', 'Pindah folder, mis. "cd projects"')],
      ['type <file>', t('Print a file, e.g. "type about.txt"', 'Cetak isi berkas, mis. "type about.txt"')],
      ['tree', t('Show every folder and file', 'Tampilkan semua folder dan berkas')],
      ['start <file>', t('Open a file or program', 'Buka berkas atau program')],
    ],
  ],
  [
    t('About me', 'Tentang saya'),
    [
      ['whoami', t('Who is Wangsit?', 'Siapa Wangsit?')],
      ['projects', t('Every project, by folder', 'Semua proyek, per folder')],
      ['project <name>', t('The full story of one project, e.g. "project levra"', 'Cerita lengkap satu proyek, mis. "project levra"')],
      ['skills', t('Skills and how many projects use them', 'Keahlian dan berapa proyek yang memakainya')],
      ['hackathons', t('Every hackathon, oldest first', 'Semua hackathon, dari yang terlama')],
      ['experience', t('Education and committees', 'Pendidikan dan kepanitiaan')],
      ['contact', t('How to reach me', 'Cara menghubungi saya')],
      ['cv', t('Open my résumé', 'Buka CV saya')],
    ],
  ],
  [
    t('Do things', 'Aksi'),
    [
      ['mail', t('Send me a message from here', 'Kirim pesan ke saya dari sini')],
      ['open <app>', t('Open a window, e.g. "open snake"', 'Buka jendela, mis. "open snake"')],
      ['iexplore [site]', t('Browse the web, e.g. "iexplore levra"', 'Jelajahi web, mis. "iexplore levra"')],
      ['sysinfo', t('System information', 'Informasi sistem')],
      ['color [xy]', t('Change colours, e.g. "color 0a". "color" resets', 'Ganti warna, mis. "color 0a". "color" saja untuk mengatur ulang')],
      ['history', t('Commands you typed', 'Perintah yang kamu ketik')],
      ['sudo hire wangsit', t('You know you want to', 'Kamu tahu kamu mau')],
      ['cls', t('Clear the screen', 'Bersihkan layar')],
      ['exit', t('Close this window', 'Tutup jendela ini')],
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
      const size = c.kind === 'dir' ? '<DIR>' : fileSize(c).toLocaleString(locale).padStart(10)
      return `${pad(base, 9)}${pad(ext, 5)}${pad(size, 14)}${c.date}  ${c.long}`
    }),
  ]
  const files = dir.children.filter((c): c is FileNode => c.kind === 'file')
  const bytes = files.reduce((n, f) => n + fileSize(f), 0)
  return [
    t(' Volume in drive C is WNGSTNR', ' Volume di drive C adalah WNGSTNR'),
    t(' Volume Serial Number is 1998-0914', ' Nomor Seri Volume adalah 1998-0914'),
    t(` Directory of ${pathOf(chain)}`, ` Direktori dari ${pathOf(chain)}`),
    '',
    ...rows,
    t(
      `${String(files.length).padStart(9)} file(s)${bytes.toLocaleString('en-US').padStart(15)} bytes`,
      `${String(files.length).padStart(9)} berkas${bytes.toLocaleString(locale).padStart(15)} byte`,
    ),
    t(
      `${String(dir.children.length - files.length).padStart(9)} dir(s)        640,000 bytes free`,
      `${String(dir.children.length - files.length).padStart(9)} direktori      640.000 byte bebas`,
    ),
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
    return t(`Starting ${node.name}...`, `Memulai ${node.name}...`)
  }
  if (o.kind === 'url') {
    window.open(o.url, '_blank', 'noopener')
    return t(`Opening ${node.name}...`, `Membuka ${node.name}...`)
  }
  openProject(env, o.name)
  return t(`Opening ${o.name} in the Projects window...`, `Membuka ${o.name} di jendela Proyek...`)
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
      if (!target) return t('File Not Found', 'Berkas tidak ditemukan')
      if (target.node.kind === 'file') return dirListing({ ...target.chain[target.chain.length - 1], children: [target.node] }, target.chain)
      return dirListing(target.node, target.chain)
    }
    case 'cd':
    case 'chdir': {
      if (!arg) return pathOf(env.cwd)
      const target = resolve(env.cwd, arg)
      if (!target || target.node.kind !== 'dir') return t('Invalid directory', 'Direktori tidak valid')
      env.setCwd(target.chain)
      return null
    }
    case 'type':
    case 'cat': {
      if (!arg) return t('Required parameter missing', 'Parameter yang diperlukan tidak ada')
      const target = resolve(env.cwd, arg)
      if (!target) return t('File not found', 'Berkas tidak ditemukan')
      if (target.node.kind === 'dir') return t('Access denied', 'Akses ditolak')
      return linkify(target.node.text())
    }
    case 'tree': {
      const target = arg ? resolve(env.cwd, arg) : { chain: env.cwd, node: env.cwd[env.cwd.length - 1] }
      if (!target || target.node.kind !== 'dir') return t('Invalid path', 'Path tidak valid')
      return [t('Folder PATH listing for volume WNGSTNR', 'Daftar PATH folder untuk volume WNGSTNR'), pathOf(target.chain), ...treeLines(target.node)].join('\n')
    }
    case 'start':
    case 'open': {
      if (!arg) return t('Usage: start <file>   or   open <app>', 'Pemakaian: start <berkas>   atau   open <app>')
      const app = OPENABLE[arg.toLowerCase().replace(/\.exe$/, '')]
      if (app) {
        env.ctx.launch(app)
        return t(`Opening ${arg}...`, `Membuka ${arg}...`)
      }
      const target = resolve(env.cwd, arg)
      // Not a file here, but an address: open it in Internet Explorer
      if (!target && (/^https?:\/\//i.test(arg) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(arg))) {
        requestUrl(arg)
        env.ctx.launch('ie')
        return t(`Opening ${arg} in Internet Explorer...`, `Membuka ${arg} di Internet Explorer...`)
      }
      if (!target) return t(
          `Cannot find "${arg}". Try: ${Object.keys(OPENABLE).join(', ')}, or a file from "dir"`,
          `Tidak menemukan "${arg}". Coba: ${Object.keys(OPENABLE).join(', ')}, atau berkas dari "dir"`,
        )
      return start(env, target.node, target.chain)
    }

    /* About me */
    case 'whoami':
      return [`${profile.name}`, `${profile.role} · ${profile.city}`, '', ...[...profile.intro, ...profile.about].map((p) => wrap(p) + '\n'), t('More in ABOUT.TXT, type "type about.txt".', 'Selengkapnya di ABOUT.TXT, ketik "type about.txt".')].join('\n')
    case 'skills':
      return skillsText()
    case 'projects':
      return [
        t(` Every project, by folder. Browse them with "cd projects".`, ` Semua proyek, per folder. Jelajahi dengan "cd projects".`),
        '',
        ...folders.flatMap((f) => [
          ` ${f.name}`,
          ...f.items.map((p) => `   ${pad(localDate(p.date), 10)}${pad(p.name, 28)}${p.awards ? t('[WINNER] ', '[MENANG] ') : '         '}${p.role}`),
          '',
        ]),
        t(` ${projects.length} project(s). Type "project <name>" for the full story.`, ` ${projects.length} proyek. Ketik "project <nama>" untuk cerita lengkapnya.`),
      ].join('\n')
    case 'project': {
      if (!arg) return t('Usage: project <name>   e.g. project levra', 'Pemakaian: project <nama>   mis. project levra')
      const p = findProject(arg)
      if (!p) return t(`File not found - ${arg.toUpperCase()}`, `Berkas tidak ditemukan - ${arg.toUpperCase()}`)
      return (
        <>
          {linkify(projectText(p))}
          {'\n\n'}
          <Action onClick={() => openProject(env, p.name)}>[ {t(`Open ${p.name} in the Projects window`, `Buka ${p.name} di jendela Proyek`)} ]</Action>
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
      if (!profile.resumeUrl) return t('Résumé coming soon.', 'CV segera hadir.')
      window.open(profile.resumeUrl, '_blank', 'noopener')
      return t('Opening résumé...', 'Membuka CV...')
    case 'guestbook':
      env.ctx.launch('guestbook')
      return t('Opening guestbook...', 'Membuka buku tamu...')

    /* Do things */
    case 'iexplore':
    case 'explorer':
      if (arg) requestUrl(arg)
      env.ctx.launch('ie')
      return arg
        ? t(`Opening ${arg} in Internet Explorer...`, `Membuka ${arg} di Internet Explorer...`)
        : t('Starting Internet Explorer...', 'Memulai Internet Explorer...')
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
      if (!/^[0-9A-F]{2}$/.test(arg.toUpperCase())) return t('Usage: color <background><text>, two hex digits. Example: color 0a', 'Pemakaian: color <latar><teks>, dua digit hex. Contoh: color 0a')
      if (bg === fg) return t('The background and text cannot be the same colour.', 'Warna latar dan teks tidak boleh sama.')
      env.setColor(arg.toUpperCase())
      return null
    }
    case 'history':
      return env.history().length
        ? [...env.history()].reverse().map((h, i) => `${String(i + 1).padStart(4)}  ${h}`).join('\n')
        : t('No commands yet.', 'Belum ada perintah.')
    // Owner-only: stores the guestbook admin token in this browser (not listed in help)
    case 'admin':
      if (args[0] === 'login' && args[1]) {
        setAdminToken(args[1])
        return t('Admin token saved. Reopen the Guestbook to reply to or delete messages.', 'Token admin tersimpan. Buka ulang Buku Tamu untuk membalas atau menghapus pesan.')
      }
      if (args[0] === 'logout') {
        setAdminToken(null)
        return t('Admin token removed from this browser.', 'Token admin dihapus dari browser ini.')
      }
      return t('Usage: admin login <token> | admin logout', 'Pemakaian: admin login <token> | admin logout')
    case 'sudo':
      if (/^hire\s+wangsit$/i.test(arg)) {
        return (
          <>
            {t('[sudo] password for recruiter: ********\n\n', '[sudo] kata sandi untuk recruiter: ********\n\n')}
            {t('Checking candidate ................ OK\n', 'Memeriksa kandidat ................ OK\n')}
            {t(`Hackathon prizes .................. $${totalPrize.toLocaleString('en-US')}\n`, `Hadiah hackathon ................... $${totalPrize.toLocaleString(locale)}\n`)}
            {t(`Projects shipped .................. ${projects.length}\n`, `Proyek rilis ....................... ${projects.length}\n`)}
            {t('Coffee dependency ................. CRITICAL\n\n', 'Ketergantungan kopi ............... KRITIS\n\n')}
            {t('Permission granted. Next step: type ', 'Izin diberikan. Langkah berikutnya: ketik ')}
            <Action onClick={() => env.startMail()}>mail</Action>
            {t(' and say hi :)', ' lalu sapa saya :)')}
          </>
        )
      }
      return t(`${input}: Permission denied. Nice try though.`, `${input}: Izin ditolak. Usaha bagus sih.`)
    case 'cls':
    case 'clear':
      return 'clear'
    case 'exit':
      env.ctx.close()
      return null
    case 'echo':
      return arg
    case 'date':
      return t(new Date().toString(), new Date().toLocaleString(locale))
    case 'ver':
      return t('wngstnr [Version 4.00.2026]', 'wngstnr [Versi 4.00.2026]')
    case 'rm':
    case 'del':
    case 'format':
    case 'deltree':
      return t('Access denied. These bugs are load-bearing.', 'Akses ditolak. Bug-bug ini menopang seluruh sistem.')
    default:
      return t(
        `Bad command or file name: ${cmd}\nType "help" to see what I can do.`,
        `Perintah atau nama berkas salah: ${cmd}\nKetik "help" untuk melihat apa yang bisa saya lakukan.`,
      )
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

