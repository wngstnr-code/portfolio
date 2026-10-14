import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { apps, appById, type AppContext, type AppId } from './registry.tsx'
import { projects, type Project } from '../data/profile.ts'
import { folderOf } from '../data/projectFolders.ts'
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
    if (!res.ok) throw new Error(res.status === 403 ? 'GitHub rate limit reached, try again later.' : `GitHub returned ${res.status}`)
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
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days} days ago`
  const months = Math.floor(days / 30)
  return months === 1 ? '1 month ago' : `${months} months ago`
}
const status = (iso: string) => {
  const days = (Date.now() - Date.parse(iso)) / DAY_MS
  return days < 7 ? 'Running' : days < 30 ? 'Idle' : 'Sleeping'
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
  { key: 'system', image: 'system', status: 'Running', language: '—', endMessage: 'Cannot end System. It is holding this whole portfolio together.' },
  { key: 'wngstnr', image: 'wngstnr.exe', status: 'Running', language: 'TypeScript', endMessage: 'Ending wngstnr.exe would turn this computer off. Use Start > Shut Down for that.' },
  { key: 'coffee', image: 'coffee.exe', status: 'Running', language: '☕', endMessage: 'Unable to terminate coffee.exe. Wangsit would stop responding.' },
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
      ? `Access is denied. Wangsit is still shipping ${project.name}.`
      : `${r.name.toLowerCase()}.exe has been ended. Just kidding, it lives on GitHub.`,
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
  ['applications', 'Applications'],
  ['processes', 'Processes'],
  ['performance', 'Performance'],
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
        {TABS.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {tab === 'applications' && <Applications ctx={ctx} setDialog={setDialog} close={close} />}

        {tab !== 'applications' && !stats && !error && <p className="taskmgr-msg">Loading live data from GitHub…</p>}
        {tab !== 'applications' && error && (
          <div className="taskmgr-msg">
            <p>{error}</p>
            <button className="btn" onClick={retry}>
              Retry
            </button>
          </div>
        )}
        {stats && tab === 'processes' && <Processes stats={stats} ctx={ctx} setDialog={setDialog} close={close} />}
        {stats && tab === 'performance' && <Performance stats={stats} />}
      </div>

      <div className="status-bar">
        <span className="sunken">Processes: {stats ? stats.repos.length + SYSTEM.length : '…'}</span>
        <span className="sunken">Running: {stats ? running + SYSTEM.length : '…'}</span>
        <span className="sunken">Windows: {ctx.windows.length}</span>
        <span className="sunken">Followers: {stats?.user.followers ?? '…'}</span>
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
      title: 'Create New Task',
      icon: '⛔',
      body: `Windows cannot find '${newTask.trim()}'. Make sure you typed the name correctly, then try again. Try: ${apps
        .map((a) => a.id)
        .join(', ')}.`,
      buttons: [{ label: 'OK', onClick: close }],
    })
  }

  return (
    <>
      <div className="table-wrap sunken">
        <table className="proc-table">
          <thead>
            <tr>
              <th>Task</th>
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
                  <td className="status-running">{w.minimized ? 'Minimized' : 'Running'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {askingNew ? (
        <form className="tm-newtask" onSubmit={runNew}>
          <label>
            Open:
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} placeholder="snake, projects, guestbook…" autoFocus />
          </label>
          <button className="btn" type="submit">
            OK
          </button>
          <button className="btn" type="button" onClick={() => setAskingNew(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="taskmgr-actions">
          <span className="muted">Every window open on this computer, live.</span>
          <span className="row">
            <button className="btn" disabled={!current} onClick={() => current && ctx.closeApp(current.id)}>
              End Task
            </button>
            <button className="btn" disabled={!current} onClick={() => current && ctx.launch(current.id)}>
              Switch To
            </button>
            <button className="btn" onClick={() => setAskingNew(true)}>
              New Task…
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
      title: 'Task Manager Warning',
      icon: '⚠️',
      body: (
        <>
          WARNING: Ending a process can cause undesired results, including loss of data and system instability.
          <br />
          <br />
          Are you sure you want to end <b>{p.image}</b>?
        </>
      ),
      buttons: [
        {
          label: 'Yes',
          onClick: () =>
            setDialog({ title: 'Unable to Terminate Process', icon: '⛔', body: p.endMessage, buttons: [{ label: 'OK', onClick: close }] }),
        },
        { label: 'No', onClick: close },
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
              {header('image', 'Image Name')}
              {header('status', 'Status')}
              {header('language', 'Language')}
              {header('pushedAt', 'Last Push')}
              {header('portfolio', 'Portfolio')}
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
                <td className={`status-${p.status.toLowerCase()}`}>{p.status}</td>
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
          ? `${current.project.name}: double-click to read its story.`
          : (current?.repo?.description ?? 'Double-click a process to open it. Click a column to sort.')}
      </p>
      <div className="taskmgr-actions tm-buttons">
        <span className="row">
          <button className="btn" disabled={!current} onClick={() => current && endProcess(current)}>
            End Process
          </button>
          <button className="btn" disabled={!current?.project} onClick={() => current?.project && openProject(current.project)}>
            View Project
          </button>
          <button className="btn" disabled={!current?.repo} onClick={() => current?.repo && window.open(current.repo.html_url, '_blank', 'noopener')}>
            Open Repo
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
          <legend>Commit Usage</legend>
          <div className="crt-box crt-meter" aria-label={`Active on ${usage}% of the last ${DAYS} days`}>
            <div className="crt-segments">
              {Array.from({ length: SEGMENTS }, (_, i) => (
                <span key={i} className={SEGMENTS - i <= lit ? 'on' : ''} />
              ))}
            </div>
            <span className="crt-label">{usage} %</span>
          </div>
        </fieldset>
        <fieldset className="perf-history">
          <legend>Commit Usage History</legend>
          <div className="crt-box" role="img" aria-label={`${total} pushes and pull requests in the last ${DAYS} days`}>
            <svg viewBox="0 0 300 100" preserveAspectRatio="none">
              <polyline points={points} fill="none" stroke="#00ff00" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
        </fieldset>
      </div>

      <div className="perf-bottom">
        <fieldset>
          <legend>Totals (last {DAYS} days)</legend>
          <dl className="perf-totals">
            <dt>Pushes &amp; PRs</dt>
            <dd>{total}</dd>
            <dt>Active days</dt>
            <dd>
              {activeDays} / {DAYS}
            </dd>
            <dt>Busiest day</dt>
            <dd>{max === 1 && total === 0 ? 0 : max}</dd>
            <dt>Stars</dt>
            <dd>{stars}</dd>
          </dl>
        </fieldset>
        <fieldset>
          <legend>Languages (by repository)</legend>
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

      <p className="muted perf-foot">Live from github.com/{USER} · updated {ago(new Date(stats.fetchedAt).toISOString())}</p>
    </div>
  )
}
