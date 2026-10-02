import { useCallback, useEffect, useState } from 'react'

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

type Tab = 'processes' | 'performance'

export default function TaskManager() {
  const [tab, setTab] = useState<Tab>('processes')
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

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
  const stars = stats ? stats.repos.reduce((n, r) => n + r.stargazers_count, 0) : 0
  const selectedRepo = stats?.repos.find((r) => r.name === selected)

  return (
    <div className="taskmgr">
      <div className="tabs" role="tablist">
        {(['processes', 'performance'] as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t === 'processes' ? 'Processes' : 'Performance'}
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {!stats && !error && <p className="taskmgr-msg">Loading live data from GitHub…</p>}
        {error && (
          <div className="taskmgr-msg">
            <p>{error}</p>
            <button className="btn" onClick={retry}>
              Retry
            </button>
          </div>
        )}

        {stats && tab === 'processes' && (
          <>
            <div className="table-wrap sunken">
              <table className="proc-table">
                <thead>
                  <tr>
                    <th>Image Name</th>
                    <th>Status</th>
                    <th>Language</th>
                    <th>Last Push</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.repos.map((r) => (
                    <tr
                      key={r.name}
                      className={selected === r.name ? 'selected' : ''}
                      onClick={() => setSelected(r.name)}
                      onDoubleClick={() => window.open(r.html_url, '_blank', 'noopener')}
                    >
                      <td>{r.name.toLowerCase()}.exe</td>
                      <td className={`status-${status(r.pushed_at).toLowerCase()}`}>{status(r.pushed_at)}</td>
                      <td>{r.language ?? '—'}</td>
                      <td>{ago(r.pushed_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="taskmgr-actions">
              <span className="muted">{selectedRepo?.description ?? 'Double-click a process to open its repository.'}</span>
              <button
                className="btn"
                disabled={!selectedRepo}
                onClick={() => selectedRepo && window.open(selectedRepo.html_url, '_blank', 'noopener')}
              >
                Open Repo
              </button>
            </div>
          </>
        )}

        {stats && tab === 'performance' && <Performance stats={stats} />}
      </div>

      <div className="status-bar">
        <span className="sunken">Processes: {stats?.repos.length ?? '…'}</span>
        <span className="sunken">Running: {running}</span>
        <span className="sunken">Stars: {stars}</span>
        <span className="sunken">Followers: {stats?.user.followers ?? '…'}</span>
      </div>
    </div>
  )
}

function Performance({ stats }: { stats: Stats }) {
  const days = activity(stats.events)
  const max = Math.max(1, ...days)
  const total = days.reduce((a, b) => a + b, 0)
  const activeDays = days.filter(Boolean).length
  const langs = languages(stats.repos)
  const langMax = Math.max(1, ...langs.map(([, n]) => n))

  return (
    <div className="perf">
      <fieldset>
        <legend>Commit activity (last {DAYS} days)</legend>
        <div className="perf-row">
          <div className="meter sunken" aria-hidden>
            <div className="meter-fill" style={{ height: `${Math.round((activeDays / DAYS) * 100)}%` }} />
          </div>
          <div className="graph sunken" role="img" aria-label={`${total} pushes and pull requests in the last ${DAYS} days`}>
            {days.map((n, i) => (
              <div key={i} className="bar" style={{ height: `${(n / max) * 100}%` }} title={`${n} event(s)`} />
            ))}
          </div>
        </div>
        <p className="perf-caption">
          {total} pushes &amp; PRs · active {activeDays}/{DAYS} days
        </p>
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

      <p className="muted perf-foot">Live from github.com/{USER} · updated {ago(new Date(stats.fetchedAt).toISOString())}</p>
    </div>
  )
}
