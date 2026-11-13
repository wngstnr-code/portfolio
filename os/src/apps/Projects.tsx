import { useEffect, useRef, useState } from 'react'
import { achievements, eventCount, projects, type Project } from '../data/profile.ts'
import { projectDetails } from '../data/projectDetails.ts'
import { folderOf, folders, type Folder } from '../data/projectFolders.ts'
import { when } from '../data/timeline.ts'
import { CategoryFolderIcon, IEIcon, LinkIcon, type LinkKind } from '../components/icons.tsx'
import { clearPendingProject, onProjectRequest, peekPendingProject, requestUrl } from '../projectLink.ts'
import { localDate, t } from '../i18n.ts'
import type { AppContext } from './registry.tsx'

const winners = projects.filter((p) => p.awards)
// The project behind the largest prize, suggested as a place to start
const biggestWin = projects.find(
  (p) => p.name === [...achievements].sort((a, b) => (b.prizeUsd ?? 0) - (a.prizeUsd ?? 0))[0].project,
)!
// Reading order of the tree, used for Previous / Next
const ordered = folders.flatMap((f) => f.items)

const LIVE_SITE = t('Live site', 'Situs live')
const SOURCE_CODE = t('Source code', 'Kode sumber')

// Picks the icon for a link button from its label
const linkKind = (label: string): LinkKind => {
  if (label === LIVE_SITE) return 'site'
  if (label === SOURCE_CODE) return 'source'
  if (/^(demo video|video demo)/i.test(label)) return 'video'
  if (/^(contract|kontrak)/i.test(label)) return 'contract'
  if (/docs|dokumen|report|laporan|deck/i.test(label)) return 'doc'
  return 'other'
}

type View = { kind: 'root' } | { kind: 'folder'; folder: Folder } | { kind: 'project'; project: Project }

const host = (url: string) =>
  url
    .replace(/^https:\/\/(www\.)?/, '')
    .replace(/\/$/, '')
    // Contract addresses and ids are too long to read, keep the start and the end
    .replace(/[A-Za-z0-9]{24,}/g, (id) => `${id.slice(0, 8)}…${id.slice(-4)}`)

function Overview({ go }: { go: (v: View) => void }) {
  const newest = [...projects].sort((a, b) => when(b.date) - when(a.date))[0]
  const project = (p: Project) => (
    <button type="button" className="link-btn" onClick={() => go({ kind: 'project', project: p })}>
      {p.name}
    </button>
  )

  return (
    <div className="doc story">
      <h1>{t('Projects', 'Proyek')}</h1>
      <p className="subtitle">{t('& hackathon builds', '& karya hackathon')}</p>
      <p>
        {t(
          `This folder holds everything I have built so far: ${projects.length} projects, most of them made in a few days for one of ${eventCount} hackathons and competitions. I sorted them by the problem they take on rather than by date, so related ideas sit next to each other.`,
          `Folder ini berisi semua yang pernah saya bangun sejauh ini: ${projects.length} proyek, kebanyakan dikerjakan dalam beberapa hari untuk salah satu dari ${eventCount} hackathon dan kompetisi. Saya mengurutkannya berdasarkan masalah yang diselesaikan, bukan tanggal, jadi ide yang berkaitan berada berdekatan.`,
        )}
      </p>
      <p>
        {t(
          <>
            Open a folder from the tree on the left or from the list below. If you only have a minute, start with{' '}
            {project(biggestWin)}, my biggest win so far, or {project(newest)}, the newest one.
          </>,
          <>
            Buka folder dari pohon di sebelah kiri atau dari daftar di bawah. Kalau cuma punya semenit, mulai dari{' '}
            {project(biggestWin)}, kemenangan terbesar saya sejauh ini, atau {project(newest)}, yang terbaru.
          </>,
        )}
      </p>

      <h2>{t("What's inside", 'Isinya apa saja')}</h2>
      <ul className="folder-list">
        {folders.map((f) => (
          <li key={f.name}>
            <button type="button" onClick={() => go({ kind: 'folder', folder: f })}>
              <CategoryFolderIcon badge={f.badge} size={40} />
              <span>
                <b>{f.name}</b> <span className="muted">({f.items.length})</span>
                <span className="folder-blurb">{f.blurb}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <h2>{t('Award winners', 'Pemenang penghargaan')}</h2>
      <ul className="winners">
        {winners.map((p) => (
          <li key={p.name}>
            <span aria-hidden>🏆</span>
            <span>
              {project(p)}: {p.awards!.join(', ')}
              <span className="muted"> · {p.event}</span>
            </span>
          </li>
        ))}
      </ul>

      <h2>{t('Inside a project page', 'Isi halaman proyek')}</h2>
      <p>
        {t(
          'Every project opens like a short article. It starts with a fact sheet of the event, the awards and the stack, then a screenshot of the live site. After that comes the story: the problem, how it works, and the part I built myself, taken from my own commits. It ends with links to the live site, the code and, where there is one, a demo video.',
          'Setiap proyek terbuka seperti artikel singkat. Dimulai dengan lembar fakta tentang acara, penghargaan, dan stack, lalu tangkapan layar situs live. Setelah itu ceritanya: masalahnya, cara kerjanya, dan bagian yang saya bangun sendiri, diambil dari commit saya. Diakhiri dengan tautan ke situs live, kodenya, dan video demo jika ada.',
        )}
      </p>
      <p>
        {t(
          'Use the buttons at the bottom of a page to read through every project in order, like flipping through a binder.',
          'Pakai tombol di bagian bawah halaman untuk membaca semua proyek secara berurutan, seperti membolak-balik binder.',
        )}
      </p>
    </div>
  )
}

function FolderView({ folder, go }: { folder: Folder; go: (v: View) => void }) {
  const first = folder.items[0]
  const last = folder.items[folder.items.length - 1]
  const n = folder.items.length

  return (
    <div className="doc story">
      <div className="project-head">
        <CategoryFolderIcon badge={folder.badge} open size={48} />
        <div>
          <h1>{folder.name}</h1>
          <p className="muted">
            {t(`${n} ${n === 1 ? 'project' : 'projects'}`, `${n} proyek`)} ·{' '}
            {first.date === last.date
              ? localDate(first.date)
              : t(`${localDate(first.date)} to ${localDate(last.date)}`, `${localDate(first.date)} sampai ${localDate(last.date)}`)}
          </p>
        </div>
      </div>
      {folder.story.map((para) => (
        <p key={para}>{para}</p>
      ))}

      <h2>{n === 1 ? t('The project', 'Proyeknya') : t('In the order I built them', 'Berdasarkan urutan pembuatan')}</h2>
      <ol className="project-list">
        {folder.items.map((p) => (
          <li key={p.name}>
            <button type="button" onClick={() => go({ kind: 'project', project: p })}>
              <img src={p.logo} alt="" width={40} height={40} />
              <span>
                <span className="project-list-name">
                  {p.name}
                  {p.awards && <span className="award"> 🏆 {p.awards[0]}</span>}
                </span>
                <span className="muted">
                  {localDate(p.date)}
                  {p.event && ` · ${p.event}`}
                </span>
                <span className="project-list-angle">{folder.angles[p.name] ?? p.summary}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {folder.closing && <p>{folder.closing}</p>}
      <p className="muted">{t('Pick a project above to read its full story.', 'Pilih proyek di atas untuk membaca cerita lengkapnya.')}</p>
    </div>
  )
}

function ProjectPage({ p, go, ctx }: { p: Project; go: (v: View) => void; ctx: AppContext }) {
  const d = projectDetails[p.name]
  const i = ordered.indexOf(p)
  const prev = ordered[i - 1]
  const next = ordered[i + 1]
  const links = [
    ...(p.url ? [{ label: LIVE_SITE, url: p.url }] : []),
    ...(p.repo ? [{ label: SOURCE_CODE, url: p.repo }] : []),
    ...(d?.links ?? []),
  ]

  return (
    <article className="doc story">
      <div className="project-head">
        <img src={p.logo} alt={t(`${p.name} logo`, `Logo ${p.name}`)} width={56} height={56} />
        <div>
          <h1>{p.name}</h1>
          <p className="muted">
            {p.role} · {localDate(p.date)}
          </p>
        </div>
      </div>

      <table className="facts">
        <tbody>
          {p.event && (
            <tr>
              <th>{t('Event', 'Acara')}</th>
              <td>{p.event}</td>
            </tr>
          )}
          {p.awards && (
            <tr>
              <th>{t('Awards', 'Penghargaan')}</th>
              <td>
                {p.awards.map((a) => (
                  <div key={a}>🏆 {a}</div>
                ))}
              </td>
            </tr>
          )}
          <tr>
            <th>{t('Built with', 'Dibangun dengan')}</th>
            <td>{p.stack.join(', ')}</td>
          </tr>
        </tbody>
      </table>

      <p className="intro">{p.summary}</p>

      {d?.screenshot && (
        <figure className="figure wide">
          <img src={d.screenshot} alt={t(`The ${p.name} website`, `Situs ${p.name}`)} width={1200} height={750} loading="lazy" />
          <figcaption>
            <b>{t('Figure 1:', 'Gambar 1:')}</b> {t('The live site at', 'Situs live di')} {host(p.url!)}.
          </figcaption>
        </figure>
      )}

      {d?.awardImages?.map((img, n) => (
        <figure key={img.src} className="figure wide">
          <img src={img.src} alt={img.caption} width={img.width} height={img.height} loading="lazy" />
          <figcaption>
            <b>{t(`Figure ${n + (d.screenshot ? 2 : 1)}:`, `Gambar ${n + (d.screenshot ? 2 : 1)}:`)}</b> {img.caption}
          </figcaption>
        </figure>
      ))}

      {d && (
        <>
          <h2>{t('The problem', 'Masalahnya')}</h2>
          {d.problem.map((para) => (
            <p key={para}>{para}</p>
          ))}
          <h2>{t('How it works', 'Cara kerjanya')}</h2>
          {d.howItWorks.map((para) => (
            <p key={para}>{para}</p>
          ))}
          <h2>{t('My part', 'Bagian saya')}</h2>
          <ul className="did">
            {d.whatIDid.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}

      {links.length > 0 && (
        <>
          <h2>{t('Links', 'Tautan')}</h2>
          <p className="link-buttons">
            {p.url && (
              <button
                type="button"
                className="btn icon-btn"
                onClick={() => {
                  requestUrl(p.url!)
                  ctx.launch('ie')
                }}
              >
                <IEIcon size={16} />
                {t('Open in Internet Explorer', 'Buka di Internet Explorer')}
              </button>
            )}
            {links.map((l) => (
              <a key={l.url} className="btn icon-btn" href={l.url} target="_blank" rel="noreferrer" title={host(l.url)}>
                <LinkIcon kind={linkKind(l.label)} size={16} />
                {l.label}
              </a>
            ))}
          </p>
        </>
      )}

      <p className="row pager">
        {prev && (
          <button type="button" className="btn" onClick={() => go({ kind: 'project', project: prev })}>
            ← {prev.name}
          </button>
        )}
        {next && (
          <button type="button" className="btn next" onClick={() => go({ kind: 'project', project: next })}>
            {next.name} →
          </button>
        )}
      </p>
    </article>
  )
}

// A project another window asked for (see projectLink.ts), if any
const requested = () => projects.find((p) => p.name === peekPendingProject())

export default function Projects({ ctx }: { ctx: AppContext }) {
  const [view, setView] = useState<View>(() => {
    const p = requested()
    return p ? { kind: 'project', project: p } : { kind: 'root' }
  })
  const [openFolders, setOpenFolders] = useState<Set<string>>(() => {
    const p = requested()
    return new Set(p ? [folderOf(p).name] : [])
  })
  const pane = useRef<HTMLDivElement>(null)

  const toggle = (name: string) =>
    setOpenFolders((s) => {
      const n = new Set(s)
      if (n.has(name)) n.delete(name)
      else n.add(name)
      return n
    })

  // Opening a folder or a project also expands its folder in the tree, like Explorer does
  const go = (v: View) => {
    const f = v.kind === 'folder' ? v.folder : v.kind === 'project' ? folderOf(v.project) : null
    if (f) setOpenFolders((s) => (s.has(f.name) ? s : new Set(s).add(f.name)))
    setView(v)
  }

  // Follow requests from other windows while this one is open
  useEffect(() => {
    clearPendingProject()
    return onProjectRequest((name) => {
      const p = projects.find((x) => x.name === name)
      if (!p) return
      const f = folderOf(p)
      setOpenFolders((s) => (s.has(f.name) ? s : new Set(s).add(f.name)))
      setView({ kind: 'project', project: p })
    })
  }, [])

  // Start each page at the top, not where the previous one was scrolled to
  useEffect(() => {
    pane.current?.scrollTo(0, 0)
  }, [view])

  const status =
    view.kind === 'root'
      ? t(`${folders.length} folder(s), ${projects.length} project(s)`, `${folders.length} folder, ${projects.length} proyek`)
      : view.kind === 'folder'
        ? t(`${view.folder.items.length} object(s)`, `${view.folder.items.length} objek`)
        : `${folderOf(view.project).name} \\ ${view.project.name}`

  return (
    <div className="explorer">
      <div className="split">
        <nav className="tree" aria-label={t('Project folders', 'Folder proyek')}>
          <button
            type="button"
            className={view.kind === 'root' ? 'node selected' : 'node'}
            onClick={() => go({ kind: 'root' })}
          >
            <CategoryFolderIcon open size={18} />
            <span>{t('Projects', 'Proyek')}</span>
          </button>
          <ul>
            {folders.map((f) => {
              const isOpen = openFolders.has(f.name)
              return (
                <li key={f.name}>
                  <div className="branch">
                    <button
                      type="button"
                      className="toggle"
                      aria-expanded={isOpen}
                      aria-label={`${isOpen ? t('Collapse', 'Ciutkan') : t('Expand', 'Bentangkan')} ${f.name}`}
                      onClick={() => toggle(f.name)}
                    >
                      {isOpen ? '−' : '+'}
                    </button>
                    <button
                      type="button"
                      className={view.kind === 'folder' && view.folder === f ? 'node selected' : 'node'}
                      onClick={() => go({ kind: 'folder', folder: f })}
                    >
                      <CategoryFolderIcon badge={f.badge} open={isOpen} size={18} />
                      <span>{f.name}</span>
                    </button>
                  </div>
                  {isOpen && (
                    <ul>
                      {f.items.map((p) => (
                        <li key={p.name}>
                          <button
                            type="button"
                            className={view.kind === 'project' && view.project === p ? 'node selected' : 'node'}
                            onClick={() => go({ kind: 'project', project: p })}
                          >
                            <img src={p.logo} alt="" width={16} height={16} />
                            <span>{p.name}</span>
                            {p.awards && <span aria-label={t('Award winner', 'Pemenang penghargaan')}>🏆</span>}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="pane" ref={pane}>
          {view.kind === 'root' && <Overview go={go} />}
          {view.kind === 'folder' && <FolderView folder={view.folder} go={go} />}
          {view.kind === 'project' && <ProjectPage p={view.project} go={go} ctx={ctx} />}
        </div>
      </div>
      <div className="statusbar">{status}</div>
    </div>
  )
}
