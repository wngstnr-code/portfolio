// A read-only DOS file system over the portfolio, for dir, cd, type, tree and start in the MS-DOS Prompt.
// Every file is built from the same data as the windows, so the two never drift apart.
import { locale, localDate, t } from '../i18n.ts'
import { education, eventCount, organizations, profile, type Project } from '../data/profile.ts'
import { projectDetails } from '../data/projectDetails.ts'
import { folders } from '../data/projectFolders.ts'
import { skillUsage } from '../data/skillUsage.ts'
import { stops, totalPrize, wins } from '../data/timeline.ts'

export type Open = { kind: 'app'; id: 'snake' | 'minesweeper' | 'guestbook' } | { kind: 'url'; url: string } | { kind: 'project'; name: string }
export type FileNode = { kind: 'file'; name: string; long: string; date: string; text: () => string; open?: Open }
export type DirNode = { kind: 'dir'; name: string; long: string; date: string; children: Node[] }
export type Node = FileNode | DirNode

// The 16 colours of the DOS palette, for "color" and the sysinfo swatches
export const DOS_COLORS = [
  '#000000', '#000080', '#008000', '#008080', '#800000', '#800080', '#808000', '#c0c0c0',
  '#808080', '#0000ff', '#00ff00', '#00ffff', '#ff0000', '#ff00ff', '#ffff00', '#ffffff',
]

export const WIDTH = 72

export function wrap(text: string, width = WIDTH, indent = '') {
  const lines: string[] = []
  let line = ''
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > width - indent.length) {
      lines.push(indent + line)
      line = w
    } else line = (line + ' ' + w).trim()
  }
  if (line) lines.push(indent + line)
  return lines.join('\n')
}

export const pad = (s: string, n: number) => s + ' '.repeat(Math.max(1, n - s.length))
const heading = (title: string) => `${title.toUpperCase()}\n${'='.repeat(title.length)}`
const bullets = (items: string[]) => items.map((t) => wrap(t, WIDTH, '    ').replace(/^ {4}/, '  - ')).join('\n')

// "Oct 2026" -> "10-01-26", the way DOS prints dates
const dosDate = (monthYear: string) => {
  const d = new Date(`1 ${monthYear}`)
  return `${String(d.getMonth() + 1).padStart(2, '0')}-01-${String(d.getFullYear()).slice(2)}`
}
const today = () => {
  const d = new Date()
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}-${String(d.getFullYear()).slice(2)}`
}

// 8.3 names: "Tokenized stocks" -> "TOKENI~1", unique within a folder
function shortName(long: string, ext: string, taken: Set<string>) {
  const base = long.toUpperCase().replace(/[^A-Z0-9]/g, '')
  let name = base.length <= 8 ? base : `${base.slice(0, 6)}~1`
  for (let n = 2; taken.has(name + ext); n++) name = `${base.slice(0, 6)}~${n}`
  taken.add(name + ext)
  return name + ext
}

/* ---------- Text of each file ---------- */

export function aboutText() {
  return [
    `${profile.name}`,
    `${profile.role} · ${profile.city}`,
    '',
    ...profile.intro.map((p) => wrap(p)),
    '',
    heading(t('About me', 'Tentang saya')),
    ...profile.about.map((p) => wrap(p) + '\n'),
    heading(t('How I work', 'Cara saya bekerja')),
    ...profile.howIWork.map((p) => wrap(p) + '\n'),
    heading(t('Outside of code', 'Di luar kode')),
    ...profile.hobbies.map((p) => wrap(p) + '\n'),
  ].join('\n')
}

export function skillsText() {
  const rows = profile.skills.flatMap((g) => [
    `${g.group.toUpperCase()}`,
    ...[...g.items]
      .sort((a, b) => (skillUsage[b]?.length ?? 0) - (skillUsage[a]?.length ?? 0))
      .map((s) => {
        const n = skillUsage[s]?.length ?? 0
        return `  ${pad(s, 14)}${String(n).padStart(2)}  ${'█'.repeat(n)}${n ? '' : t('(outside these projects)', '(di luar proyek ini)')}`
      }),
    '',
  ])
  return [heading(t('Skills', 'Keahlian')), t('How many of my projects use each one, checked against every repo.', 'Berapa banyak proyek saya yang memakai masing-masing, dicek ke setiap repo.'), '', ...rows].join('\n')
}

export function hackathonsText() {
  return [
    heading(t('Hackathon journey', 'Perjalanan hackathon')),
    t(`$${totalPrize.toLocaleString('en-US')} in prizes · ${wins} awards · ${eventCount} events`, `$${totalPrize.toLocaleString(locale)} hadiah · ${wins} penghargaan · ${eventCount} acara`),
    '',
    ...stops.map((s) => {
      const award = s.award ? `\n${' '.repeat(12)}${s.award.prizeUsd ? t('[WINNER]', '[MENANG]') : t('[AWARD] ', '[PIALA] ')} ${s.award.title}${s.award.prize ? ` · ${s.award.prize}` : ''}` : ''
      return `  ${pad(localDate(s.date), 10)}${s.event}\n${' '.repeat(12)}${t('with', 'bersama')} ${s.project.name} · ${s.project.role}${award}`
    }),
  ].join('\n')
}

export function experienceText() {
  return [
    heading(t('Education', 'Pendidikan')),
    `${education.school}`,
    `${education.degree}`,
    `${localDate(education.period)} · ${education.location}`,
    '',
    heading(t('Organizations & committees', 'Organisasi & kepanitiaan')),
    ...organizations.map((o) =>
      [`${o.company}`, `${o.title} · ${localDate(o.period)}`, o.about ? wrap(o.about) : '', bullets(o.points), ''].filter(Boolean).join('\n'),
    ),
    t('Hackathons are in HACKAT~1.TXT, type "type hackathons.txt" to read it.', 'Hackathon ada di HACKAT~1.TXT, ketik "type hackathons.txt" untuk membacanya.'),
  ].join('\n')
}

export function contactText() {
  return [
    heading(t('Contact', 'Kontak')),
    ...profile.contactIntro.map((p) => wrap(p)),
    '',
    `  ${pad('Email:', 11)}${profile.email}`,
    ...profile.links.map((l) => `  ${pad(l.label.split(' ')[0] + ':', 11)}${l.url}`),
    `  ${pad(t('Location:', 'Lokasi:'), 11)}${profile.city} (${profile.timeZoneLabel})`,
    '',
    t('Type "mail" to send me a message from right here.', 'Ketik "mail" untuk mengirim pesan ke saya dari sini.'),
  ].join('\n')
}

export function projectText(p: Project) {
  const d = projectDetails[p.name]
  const w = t(9, 14)
  const facts = [
    `  ${pad(t('Role:', 'Peran:'), w)}${p.role}`,
    `  ${pad(t('Date:', 'Tanggal:'), w)}${localDate(p.date)}`,
    p.event && `  ${pad(t('Event:', 'Acara:'), w)}${p.event}`,
    p.awards && `  ${pad(t('Awards:', 'Penghargaan:'), w)}${p.awards.join('; ')}`,
    `  ${pad(t('Stack:', 'Teknologi:'), w)}${p.stack.join(', ')}`,
  ].filter(Boolean)
  const links = [
    p.url && `  ${pad(t('Live site:', 'Situs live:'), 12)}${p.url}`,
    p.repo && `  ${pad(t('Source:', 'Sumber:'), 12)}${p.repo}`,
    ...(d?.links ?? []).map((l) => `  ${pad(l.label.split(' (')[0] + ':', 12)}${l.url}`),
  ].filter(Boolean)
  return [
    heading(p.name),
    ...facts,
    '',
    wrap(p.summary),
    ...(d
      ? [
          '',
          heading(t('The problem', 'Masalahnya')),
          ...d.problem.map((t) => wrap(t) + '\n'),
          heading(t('How it works', 'Cara kerjanya')),
          ...d.howItWorks.map((t) => wrap(t) + '\n'),
          heading(t('My part', 'Bagian saya')),
          bullets(d.whatIDid),
        ]
      : []),
    '',
    heading(t('Links', 'Tautan')),
    ...links,
  ].join('\n')
}

/* ---------- The tree ---------- */

function build(): DirNode {
  const rootTaken = new Set<string>()
  const dirTaken = new Set<string>()
  const projectDirs: DirNode[] = folders.map((f) => {
    const taken = new Set<string>()
    return {
      kind: 'dir',
      name: shortName(f.name, '', dirTaken),
      long: f.name,
      date: dosDate(f.items[f.items.length - 1].date),
      children: f.items.map((p) => ({
        kind: 'file',
        name: shortName(p.name, '.TXT', taken),
        long: `${p.name.toLowerCase()}.txt`,
        date: dosDate(p.date),
        text: () => projectText(p),
        open: { kind: 'project', name: p.name },
      })),
    }
  })
  const file = (long: string, ext: string, text: () => string, open?: Open): FileNode => ({
    kind: 'file',
    name: shortName(long, ext, rootTaken),
    long: `${long}${ext.toLowerCase()}`,
    date: today(),
    text,
    open,
  })

  return {
    kind: 'dir',
    name: 'WNGSTNR',
    long: 'WNGSTNR',
    date: today(),
    children: [
      { kind: 'dir', name: 'PROJECTS', long: t('Projects', 'Proyek'), date: today(), children: projectDirs },
      {
        kind: 'dir',
        name: 'GAMES',
        long: 'Games',
        date: today(),
        children: [
          { kind: 'file', name: 'SNAKE.EXE', long: 'snake.exe', date: today(), text: binary, open: { kind: 'app', id: 'snake' } },
          { kind: 'file', name: 'WINMINE.EXE', long: 'winmine.exe', date: today(), text: binary, open: { kind: 'app', id: 'minesweeper' } },
        ],
      },
      file('about', '.TXT', aboutText),
      file('contact', '.TXT', contactText),
      file('cv', '.PDF', binary, profile.resumeUrl ? { kind: 'url', url: profile.resumeUrl } : undefined),
      file('experience', '.TXT', experienceText),
      file('guestbook', '.LNK', binary, { kind: 'app', id: 'guestbook' }),
      file('hackathons', '.TXT', hackathonsText),
      file('skills', '.TXT', skillsText),
    ],
  }
}

// What "type" prints for files that are not text
function binary() {
  return 'MZ\u0090\u0003\u0004\u00ff\u00ff\u00b8@\u000e\u001f\u00ba\u000e\u00b4\t\u00cd!\u00b8\u0001L\u00cd!This program cannot be run in DOS mode.'
}

export const root = build()

/* ---------- Paths ---------- */

export const matches = (node: Node, name: string) => {
  const n = name.toLowerCase().replace(/^"|"$/g, '')
  return node.name.toLowerCase() === n || node.long.toLowerCase() === n
}

/** Resolves a DOS path from the current directory. Returns the chain of directories and the final node. */
export function resolve(cwd: DirNode[], path: string): { chain: DirNode[]; node: Node } | null {
  const clean = path.trim().replace(/^"|"$/g, '')
  let chain = clean.startsWith('\\') || /^c:\\?/i.test(clean) ? [root] : [...cwd]
  const parts = clean.replace(/^c:/i, '').split(/[\\/]+/).filter(Boolean)
  let node: Node = chain[chain.length - 1]
  for (const [i, part] of parts.entries()) {
    if (part === '.') continue
    if (part === '..') {
      if (chain.length > 1) chain = chain.slice(0, -1)
      node = chain[chain.length - 1]
      continue
    }
    const dir = chain[chain.length - 1]
    const next = dir.children.find((c) => matches(c, part))
    if (!next) return null
    if (next.kind === 'dir') {
      chain = [...chain, next]
      node = next
    } else {
      if (i !== parts.length - 1) return null
      node = next
    }
  }
  return { chain, node }
}

export const pathOf = (chain: DirNode[]) => `C:\\${chain.map((d) => d.name).join('\\')}`

export const fileSize = (f: FileNode) => new TextEncoder().encode(f.text()).length

/** Every project file, for "project <name>" and tab completion */
export const projectFiles = () =>
  root.children
    .filter((c): c is DirNode => c.kind === 'dir' && c.name === 'PROJECTS')
    .flatMap((d) => d.children.flatMap((f) => (f.kind === 'dir' ? f.children : [])))

