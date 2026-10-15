import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { apps, appById, type AppContext, type AppId } from './registry.tsx'
import { projects, type Project } from '../data/profile.ts'
import { folderOf } from '../data/projectFolders.ts'
import { t } from '../i18n.ts'
import { requestProject } from '../projectLink.ts'

const USER = 'wngstnr-code'
const API = 'https://api.github.com'
const CACHE_KEY = 'taskmgr-github-v1'
const CACHE_MS = 15 * 60 * 1000
const DAYS = 30

type Repo = {
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  pushed_at: string
  fork: boolean
}

type GithubEvent = { type: string; created_at: string; repo: { name: string } }

type Stats = {
  user: { public_repos: number; followers: number; html_url: string }
  repos: Repo[]
  events: GithubEvent[]
  fetchedAt: number
}

// Unauthenticated GitHub API allows 60 requests/hour per visitor, so results are cached
async function loadStats(force: boolean): Promise<Stats> {
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Stats | null
      if (cached && Date.now() - cached.fetchedAt < CACHE_MS) return cached
    } catch {
      // Storage can be unavailable (private mode); just fetch
    }
  }
  const get = async <T,>(path: string): Promise<T> => {
    const res = await fetch(`${API}${path}`)
    if (!res.ok) throw new Error(res.status === 403 ? t('GitHub rate limit reached, try again later.', 'Batas permintaan GitHub tercapai, coba lagi nanti.') : t(`GitHub returned ${res.status}`, `GitHub mengembalikan ${res.status}`))
    return res.json()
  }
  const [user, repos, page1, page2] = await Promise.all([
    get<Stats['user']>(`/users/${USER}`),
    get<Repo[]>(`/users/${USER}/repos?per_page=100&sort=pushed`),
    get<GithubEvent[]>(`/users/${USER}/events/public?per_page=100&page=1`),
    get<GithubEvent[]>(`/users/${USER}/events/public?per_page=100&page=2`),
  ])
  const stats = { user, repos: repos.filter((r) => !r.fork), events: [...page1, ...page2], fetchedAt: Date.now() }
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(stats))
  } catch {
    // Ignore storage errors
  }
  return stats
}

const DAY_MS = 24 * 60 * 60 * 1000
const ago = (iso: string) => {
  const days = Math.floor((Date.now() - Date.parse(iso)) / DAY_MS)
  if (days <= 0) return t('today', 'hari ini')
  if (days === 1) return t('yesterday', 'kemarin')
  if (days < 30) return t(`${days} days ago`, `${days} hari lalu`)
  const months = Math.floor(days / 30)
  return months === 1 ? t('1 month ago', '1 bulan lalu') : t(`${months} months ago`, `${months} bulan lalu`)
}
const status = (iso: string) => {
  const days = (Date.now() - Date.parse(iso)) / DAY_MS
  return days < 7 ? 'Running' : days < 30 ? 'Idle' : 'Sleeping'
}

const STATUS_LABEL: Record<string, string> = {
  Running: t('Running', 'Berjalan'),
  Idle: t('Idle', 'Menganggur'),
  Sleeping: t('Sleeping', 'Tidur'),
}

/** Push and pull request events per day for the last DAYS days, oldest first. */
function activity(events: GithubEvent[]) {
  const counts = new Array(DAYS).fill(0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  for (const e of events) {
    if (e.type !== 'PushEvent' && e.type !== 'PullRequestEvent') continue
    const day = Math.floor((today.getTime() - new Date(e.created_at).setHours(0, 0, 0, 0)) / DAY_MS)
    if (day >= 0 && day < DAYS) counts[DAYS - 1 - day]++
  }
  return counts
}

function languages(repos: Repo[]) {
  const counts = new Map<string, number>()
  repos.forEach((r) => r.language && counts.set(r.language, (counts.get(r.language) ?? 0) + 1))
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)
}

// The portfolio project a repository belongs to, matched on its GitHub URL
const projectOf = (repo: Repo) => projects.find((p) => p.repo?.toLowerCase() === repo.html_url.toLowerCase())

/* ---------- Processes ---------- */

type Proc = {
  key: string
  image: string
  status: string
  language: string
  pushedAt?: string
  repo?: Repo
  project?: Project
  // What "End Process" answers, once the warning is confirmed
  endMessage: string
}

// Always running, whatever GitHub says
const SYSTEM: Proc[] = [
  { key: 'system', image: 'system', status: 'Running', language: '—', endMessage: t('Cannot end System. It is holding this whole portfolio together.', 'Tidak bisa mengakhiri System. Dialah yang menyatukan seluruh portofolio ini.') },
  { key: 'wngstnr', image: 'wngstnr.exe', status: 'Running', language: 'TypeScript', endMessage: t('Ending wngstnr.exe would turn this computer off. Use Start > Shut Down for that.', 'Mengakhiri wngstnr.exe akan mematikan komputer ini. Gunakan Start > Shut Down untuk itu.') },
  { key: 'coffee', image: 'coffee.exe', status: 'Running', language: '☕', endMessage: t('Unable to terminate coffee.exe. Wangsit would stop responding.', 'Tidak dapat menghentikan coffee.exe. Wangsit akan berhenti merespons.') },
]

const toProc = (r: Repo): Proc => {
  const project = projectOf(r)
  return {
    key: r.name,
    image: `${r.name.toLowerCase()}.exe`,
    status: status(r.pushed_at),
    language: r.language ?? '—',
    pushedAt: r.pushed_at,
    repo: r,
    project,
    endMessage: project
      ? t(`Access is denied. Wangsit is still shipping ${project.name}.`, `Akses ditolak. Wangsit masih merilis ${project.name}.`)
      : t(`${r.name.toLowerCase()}.exe has been ended. Just kidding, it lives on GitHub.`, `${r.name.toLowerCase()}.exe telah diakhiri. Bercanda, dia tetap hidup di GitHub.`),
  }
}

type SortKey = 'image' | 'status' | 'language' | 'pushedAt' | 'portfolio'
const STATUS_ORDER = ['Running', 'Idle', 'Sleeping']
const sortValue = (p: Proc, key: SortKey): string | number =>
  key === 'pushedAt'
    ? -(p.pushedAt ? Date.parse(p.pushedAt) : Infinity)
    : key === 'status'
      ? STATUS_ORDER.indexOf(p.status)
      : key === 'portfolio'
        ? (p.project ? folderOf(p.project).name : '~')
        : p[key]

/* ---------- Dialogs ---------- */

type Dialog = { title: string; icon: string; body: ReactNode; buttons: { label: string; onClick: () => void }[] }

function DialogBox({ dialog }: { dialog: Dialog }) {
  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={dialog.title}>
        <div className="dialog-title">
          <span>{dialog.title}</span>
        </div>
        <div className="dialog-body tm-dialog">
          <div className="tm-dialog-msg">
            <span className="tm-dialog-icon" aria-hidden>
              {dialog.icon}
            </span>
            <div>{dialog.body}</div>
          </div>
          <div className="dialog-actions tm-dialog-actions">
            {dialog.buttons.map((b, i) => (
              <button key={b.label} className="btn" onClick={b.onClick} autoFocus={i === 0}>
                {b.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

type Tab = 'applications' | 'processes' | 'performance'
const TABS: [Tab, string][] = [
  ['applications', t('Applications', 'Aplikasi')],
  ['processes', t('Processes', 'Proses')],
  ['performance', t('Performance', 'Kinerja')],
]

export default function TaskManager({ ctx }: { ctx: AppContext }) {
  const [tab, setTab] = useState<Tab>('applications')
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<Dialog | null>(null)

  const retry = useCallback(() => {
    setError(null)
    loadStats(true)
      .then(setStats)
      .catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    loadStats(false)
      .then(setStats)
      .catch((e: Error) => setError(e.message))
  }, [])

  const running = stats ? stats.repos.filter((r) => status(r.pushed_at) === 'Running').length : 0
  const close = () => setDialog(null)

  return (
    <div className="taskmgr">
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {tab === 'applications' && <Applications ctx={ctx} setDialog={setDialog} close={close} />}

        {tab !== 'applications' && !stats && !error && <p className="taskmgr-msg">{t('Loading live data from GitHub…', 'Memuat data langsung dari GitHub…')}</p>}
        {tab !== 'applications' && error && (
          <div className="taskmgr-msg">
            <p>{error}</p>
            <button className="btn" onClick={retry}>
              {t('Retry', 'Coba lagi')}
            </button>
          </div>
        )}
        {stats && tab === 'processes' && <Processes stats={stats} ctx={ctx} setDialog={setDialog} close={close} />}
        {stats && tab === 'performance' && <Performance stats={stats} />}
      </div>

      <div className="status-bar">
        <span className="sunken">{t('Processes', 'Proses')}: {stats ? stats.repos.length + SYSTEM.length : '…'}</span>
        <span className="sunken">{t('Running', 'Berjalan')}: {stats ? running + SYSTEM.length : '…'}</span>
        <span className="sunken">{t('Windows', 'Jendela')}: {ctx.windows.length}</span>
        <span className="sunken">{t('Followers', 'Pengikut')}: {stats?.user.followers ?? '…'}</span>
      </div>

      {dialog && <DialogBox dialog={dialog} />}
    </div>
  )
}

type DialogProps = { setDialog: (d: Dialog | null) => void; close: () => void }

function Applications({ ctx, setDialog, close }: { ctx: AppContext } & DialogProps) {
  const [selected, setSelected] = useState<AppId | null>(null)
  const [newTask, setNewTask] = useState('')
  const [askingNew, setAskingNew] = useState(false)
  const current = ctx.windows.find((w) => w.id === selected) ?? null

  const runNew = (e: FormEvent) => {
    e.preventDefault()
    const q = newTask.trim().toLowerCase()
    const app = apps.find((a) => a.id === q || a.title.toLowerCase() === q || a.title.toLowerCase().startsWith(q))
    setAskingNew(false)
    setNewTask('')
    if (q && app) return ctx.launch(app.id)
    setDialog({
      title: t('Create New Task', 'Buat Tugas Baru'),
      icon: '⛔',
      body: t(
        `Windows cannot find '${newTask.trim()}'. Make sure you typed the name correctly, then try again. Try: ${apps.map((a) => a.id).join(', ')}.`,
        `Windows tidak dapat menemukan '${newTask.trim()}'. Pastikan nama diketik dengan benar, lalu coba lagi. Coba: ${apps.map((a) => a.id).join(', ')}.`,
      ),
      buttons: [{ label: 'OK', onClick: close }],
    })
  }

  return (
    <>
      <div className="table-wrap sunken">
        <table className="proc-table">
          <thead>
            <tr>
              <th>{t('Task', 'Tugas')}</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {ctx.windows.map((w) => {
              const { Icon } = appById(w.id)
              return (
                <tr
                  key={w.id}
                  className={selected === w.id ? 'selected' : ''}
                  onClick={() => setSelected(w.id)}
                  onDoubleClick={() => ctx.launch(w.id)}
                >
                  <td>
                    <span className="tm-task">
                      <Icon size={16} />
                      {w.title}
                    </span>
                  </td>
                  <td className="status-running">{w.minimized ? t('Minimized', 'Diminimalkan') : t('Running', 'Berjalan')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {askingNew ? (
        <form className="tm-newtask" onSubmit={runNew}>
          <label>
            {t('Open:', 'Buka:')}
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder={t('snake, projects, guestbook…', 'snake, projects, guestbook…')} autoFocus />
          </label>
          <button className="btn" type="submit">
            OK
          </button>
          <button className="btn" type="button" onClick={() => setAskingNew(false)}>
            {t('Cancel', 'Batal')}
          </button>
        </form>
      ) : (
        <div className="taskmgr-actions">
          <span className="muted">{t('Every window open on this computer, live.', 'Semua jendela yang terbuka di komputer ini, langsung.')}</span>
          <span className="row">
            <button className="btn" disabled={!current} onClick={() => current && ctx.closeApp(current.id)}>
              {t('End Task', 'Akhiri Tugas')}
            </button>
            <button className="btn" disabled={!current} onClick={() => current && ctx.launch(current.id)}>
              {t('Switch To', 'Beralih Ke')}
            </button>
            <button className="btn" onClick={() => setAskingNew(true)}>
              {t('New Task…', 'Tugas Baru…')}
            </button>
          </span>
        </div>
      )}
    </>
  )
}

function Processes({ stats, ctx, setDialog, close }: { stats: Stats; ctx: AppContext } & DialogProps) {
  const [selected, setSelected] = useState<string | null>(null)
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null)

  const repos = stats.repos.map(toProc)
  const sorted = sort
    ? [...repos].sort((a, b) => {
        const x = sortValue(a, sort.key)
        const y = sortValue(b, sort.key)
        return (x < y ? -1 : x > y ? 1 : 0) * sort.dir
      })
    : repos
  const rows = [...SYSTEM, ...sorted]
  const current = rows.find((p) => p.key === selected) ?? null

  const openProject = (p: Project) => {
    requestProject(p.name)
    ctx.launch('projects')
  }
  const open = (p: Proc) => (p.project ? openProject(p.project) : p.repo && window.open(p.repo.html_url, '_blank', 'noopener'))

  const endProcess = (p: Proc) =>
    setDialog({
      title: t('Task Manager Warning', 'Peringatan Task Manager'),
      icon: '⚠️',
      body: (
        <>
          {t(
            'WARNING: Ending a process can cause undesired results, including loss of data and system instability.',
            'PERINGATAN: Mengakhiri proses dapat menimbulkan hasil yang tidak diinginkan, termasuk hilangnya data dan sistem yang tidak stabil.',
          )}
          <br />
          <br />
          {t('Are you sure you want to end ', 'Yakin ingin mengakhiri ')}
          <b>{p.image}</b>?
        </>
      ),
      buttons: [
        {
          label: t('Yes', 'Ya'),
          onClick: () =>
            setDialog({ title: t('Unable to Terminate Process', 'Tidak Dapat Menghentikan Proses'), icon: '⛔', body: p.endMessage, buttons: [{ label: 'OK', onClick: close }] }),
        },
        { label: t('No', 'Tidak'), onClick: close },
      ],
    })

  const header = (key: SortKey, label: string) => (
    <th>
      <button
        type="button"
        className="th-sort"
        onClick={() => setSort((s) => (s?.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }))}
      >
        {label}
        {sort?.key === key && (sort.dir === 1 ? ' ▲' : ' ▼')}
      </button>
    </th>
  )

  return (
    <>
      <div className="table-wrap sunken">
        <table className="proc-table">
          <thead>
            <tr>
              {header('image', t('Image Name', 'Nama Image'))}
              {header('status', 'Status')}
              {header('language', t('Language', 'Bahasa'))}
              {header('pushedAt', t('Last Push', 'Push Terakhir'))}
              {header('portfolio', t('Portfolio', 'Portofolio'))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr
                key={p.key}
                className={[selected === p.key ? 'selected' : '', p.repo ? '' : 'system'].join(' ')}
                onClick={() => setSelected(p.key)}
                onDoubleClick={() => open(p)}
              >
                <td className="tm-image" title={p.image}>
                  <span className="tm-task">
                    {p.project ? <img src={p.project.logo} alt="" width={16} height={16} /> : <span className="tm-exe" aria-hidden />}
                    <span className="tm-name">{p.image}</span>
                  </span>
                </td>
                <td className={`status-${p.status.toLowerCase()}`}>{STATUS_LABEL[p.status]}</td>
                <td>{p.language}</td>
                <td>{p.pushedAt ? ago(p.pushedAt) : '—'}</td>
                <td>{p.project ? folderOf(p.project).name : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted tm-hint">
        {current?.project
          ? t(`${current.project.name}: double-click to read its story.`, `${current.project.name}: klik dua kali untuk membaca ceritanya.`)
          : (current?.repo?.description ?? t('Double-click a process to open it. Click a column to sort.', 'Klik dua kali proses untuk membukanya. Klik kolom untuk mengurutkan.'))}
      </p>
      <div className="taskmgr-actions tm-buttons">
        <span className="row">
          <button className="btn" disabled={!current} onClick={() => current && endProcess(current)}>
            {t('End Process', 'Akhiri Proses')}
          </button>
          <button className="btn" disabled={!current?.project} onClick={() => current?.project && openProject(current.project)}>
            {t('View Project', 'Lihat Proyek')}
          </button>
          <button className="btn" disabled={!current?.repo} onClick={() => current?.repo && window.open(current.repo.html_url, '_blank', 'noopener')}>
            {t('Open Repo', 'Buka Repo')}
          </button>
        </span>
      </div>
    </>
  )
}

function Performance({ stats }: { stats: Stats }) {
  const days = activity(stats.events)
  const max = Math.max(1, ...days)
  const total = days.reduce((a, b) => a + b, 0)
  const activeDays = days.filter(Boolean).length
  const usage = Math.round((activeDays / DAYS) * 100)
  const langs = languages(stats.repos)
  const langMax = Math.max(1, ...langs.map(([, n]) => n))
  const stars = stats.repos.reduce((n, r) => n + r.stargazers_count, 0)
  const SEGMENTS = 16
  const lit = Math.round((usage / 100) * SEGMENTS)
  // One point per day across a 300 x 100 graph, newest on the right
  const points = days.map((n, i) => `${(i / (DAYS - 1)) * 300},${100 - (n / max) * 92 - 4}`).join(' ')

  return (
    <div className="perf">
      <div className="perf-top">
        <fieldset>
          <legend>{t('Commit Usage', 'Penggunaan Commit')}</legend>
          <div className="crt-box crt-meter" aria-label={t(`Active on ${usage}% of the last ${DAYS} days`, `Aktif pada ${usage}% dari ${DAYS} hari terakhir`)}>
            <div className="crt-segments">
              {Array.from({ length: SEGMENTS }, (_, i) => (
                <span key={i} className={SEGMENTS - i <= lit ? 'on' : ''} />
              ))}
            </div>
            <span className="crt-label">{usage} %</span>
          </div>
        </fieldset>
        <fieldset className="perf-history">
          <legend>{t('Commit Usage History', 'Riwayat Penggunaan Commit')}</legend>
          <div className="crt-box" role="img" aria-label={t(`${total} pushes and pull requests in the last ${DAYS} days`, `${total} push dan pull request dalam ${DAYS} hari terakhir`)}>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none">
              <polyline points={points} fill="none" stroke="#00ff00" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </fieldset>
      </div>

      <div className="perf-bottom">
        <fieldset>
          <legend>{t(`Totals (last ${DAYS} days)`, `Total (${DAYS} hari terakhir)`)}</legend>
          <dl className="perf-totals">
            <dt>{t('Pushes & PRs', 'Push & PR')}</dt>
            <dd>{total}</dd>
            <dt>{t('Active days', 'Hari aktif')}</dt>
            <dd>
              {activeDays} / {DAYS}
            </dd>
            <dt>{t('Busiest day', 'Hari tersibuk')}</dt>
            <dd>{max === 1 && total === 0 ? 0 : max}</dd>
            <dt>{t('Stars', 'Bintang')}</dt>
            <dd>{stars}</dd>
          </dl>
        </fieldset>
        <fieldset>
          <legend>{t('Languages (by repository)', 'Bahasa (per repositori)')}</legend>
          <ul className="lang-list">
            {langs.map(([name, n]) => (
              <li key={name}>
                <span className="lang-name">{name}</span>
                <span className="lang-bar sunken">
                  <span style={{ width: `${(n / langMax) * 100}%` }} />
                </span>
                <span className="lang-count">{n}</span>
              </li>
            ))}
          </ul>
        </fieldset>
      </div>

      <p className="muted perf-foot">{t('Live from', 'Langsung dari')} github.com/{USER} · {t('updated', 'diperbarui')} {ago(new Date(stats.fetchedAt).toISOString())}</p>
    </div>
  )
}
