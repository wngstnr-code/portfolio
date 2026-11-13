import { useEffect, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import type { AppContext } from './registry.tsx'
import { eventCount, profile, projects } from '../data/profile.ts'
import { folders } from '../data/projectFolders.ts'
import { BrowserIcon, CategoryFolderIcon, IEIcon, type BrowserButton } from '../components/icons.tsx'
import { clearPendingUrl, onUrlRequest, peekPendingUrl, requestProject } from '../projectLink.ts'
import { visitorNumber } from '../guestbook.ts'
import { useCompact } from '../useCompact.ts'
import { t } from '../i18n.ts'

const HOME = 'about:home'
// Sites that ask browsers not to show them inside another page (X-Frame-Options or CSP frame-ancestors).
// Checked in October 2026; they get an "open in a new window" page instead of a blank frame.
const NO_FRAME = ['dayzro.vercel.app', 'sealedfi.xyz', 'github.com', 'linkedin.com', 'x.com', 'twitter.com']

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
const blocksFrames = (url: string) => {
  const host = hostOf(url)
  return NO_FRAME.some((d) => host === d || host.endsWith(`.${d}`))
}
// A trophy after projects that won a prize or placed
const trophy = (p: { awards?: string[] }) => (p.awards ? ' 🏆' : '')
const isWeb = (page: string) => /^https?:\/\//.test(page)
const isFramed = (page: string) => isWeb(page) && !blocksFrames(page)
// Error pages are kept in history as "error:<what was typed>"
const display = (page: string) => (page.startsWith('error:') ? page.slice(6) : page)

/** What was typed in the Address bar, as a page: home, a project's live site, or an https URL */
function toPage(input: string): string {
  const q = input.trim()
  if (!q || /^(home|about:home)$/i.test(q)) return HOME
  const project = projects.find((p) => p.url && slug(p.name) === slug(q))
  if (project?.url) return project.url
  try {
    const url = new URL(/^https?:\/\//i.test(q) ? q : `https://${q}`)
    if (!url.hostname.includes('.')) return `error:${q}`
    url.protocol = 'https:' // a secure page cannot show an insecure one
    return url.toString()
  } catch {
    return `error:${q}`
  }
}

type Menu = 'file' | 'view' | 'go' | 'favorites' | 'help'
const MENU_TITLES: Record<Menu, string> = {
  file: t('File', 'Berkas'),
  view: t('View', 'Tampilan'),
  go: t('Go', 'Buka'),
  favorites: t('Favorites', 'Favorit'),
  help: t('Help', 'Bantuan'),
}

export default function InternetExplorer({ ctx }: { ctx: AppContext }) {
  const compact = useCompact()
  const [nav, setNav] = useState(() => {
    const first = peekPendingUrl()
    return { stack: first ? [HOME, toPage(first)] : [HOME], index: first ? 1 : 0 }
  })
  const page = nav.stack[nav.index]
  const [address, setAddress] = useState(() => display(page))
  const [loading, setLoading] = useState(() => isFramed(page))
  const [reloads, setReloads] = useState(0)
  const [showFavorites, setShowFavorites] = useState(!compact)
  const [menu, setMenu] = useState<Menu | null>(null)
  const [about, setAbout] = useState(false)

  const go = (target: string) => {
    setNav((n) => ({ stack: [...n.stack.slice(0, n.index + 1), target], index: n.index + 1 }))
    setAddress(display(target))
    setLoading(isFramed(target))
    setMenu(null)
  }
  const step = (delta: -1 | 1) => {
    const index = nav.index + delta
    if (index < 0 || index >= nav.stack.length) return
    setNav({ ...nav, index })
    setAddress(display(nav.stack[index]))
    setLoading(isFramed(nav.stack[index]))
    setMenu(null)
  }
  const refresh = () => {
    setReloads((r) => r + 1)
    setLoading(isFramed(page))
    setMenu(null)
  }
  const openOutside = () => {
    if (isWeb(page)) window.open(page, '_blank', 'noopener')
    setMenu(null)
  }

  // Pages other windows ask for, like "Open in Internet Explorer" on a project
  useEffect(() => {
    clearPendingUrl()
    return onUrlRequest((url) => {
      const target = toPage(url)
      setNav((n) => ({ stack: [...n.stack.slice(0, n.index + 1), target], index: n.index + 1 }))
      setAddress(display(target))
      setLoading(isFramed(target))
    })
  }, [])

  // Some sites never fire "load" inside a frame; don't spin forever
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 20_000)
    return () => clearTimeout(t)
  }, [loading, page, reloads])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    go(toPage(address))
  }

  const tool = (kind: BrowserButton, label: string, onClick: () => void, disabled = false, pressed = false) => (
    <button type="button" className={`ie-tool ${pressed ? 'pressed' : ''}`} onClick={onClick} disabled={disabled} title={label}>
      <BrowserIcon kind={kind} size={22} />
      {!compact && <span>{label}</span>}
    </button>
  )

  const menus: Record<Menu, [string, (() => void) | null][]> = {
    file: [
      [t('Open in New Window', 'Buka di Jendela Baru'), isWeb(page) ? openOutside : null],
      [t('Close', 'Tutup'), ctx.close],
    ],
    view: [
      [
        `${showFavorites ? '✓ ' : ''}${t('Favorites Bar', 'Bilah Favorit')}`,
        () => {
          setShowFavorites((s) => !s)
          setMenu(null)
        },
      ],
      [t('Refresh', 'Segarkan'), refresh],
    ],
    go: [
      [t('Back', 'Kembali'), nav.index > 0 ? () => step(-1) : null],
      [t('Forward', 'Maju'), nav.index < nav.stack.length - 1 ? () => step(1) : null],
      [t('Home Page', 'Halaman Awal'), () => go(HOME)],
    ],
    favorites: [
      ['wngstnr Home', () => go(HOME)],
      ...folders.flatMap((f) => f.items.filter((p) => p.url).map((p): [string, () => void] => [p.name, () => go(p.url!)])),
    ],
    help: [
      [
        t('About Internet Explorer', 'Tentang Internet Explorer'),
        () => {
          setAbout(true)
          setMenu(null)
        },
      ],
    ],
  }

  return (
    <div className="ie">
      <div className="ie-menubar">
        {(Object.keys(menus) as Menu[]).map((m) => (
          <div key={m} className="ie-menu">
            <button type="button" className={menu === m ? 'open' : ''} onClick={() => setMenu(menu === m ? null : m)}>
              {MENU_TITLES[m]}
            </button>
            {menu === m && (
              <ul className="ie-dropdown" role="menu">
                {menus[m].map(([label, action]) => (
                  <li key={label} role="none">
                    <button type="button" role="menuitem" disabled={!action} onClick={() => action?.()}>
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      {menu && <div className="ie-menu-shield" onClick={() => setMenu(null)} />}

      <div className="ie-toolbar">
        {tool('back', t('Back', 'Kembali'), () => step(-1), nav.index === 0)}
        {tool('forward', t('Forward', 'Maju'), () => step(1), nav.index >= nav.stack.length - 1)}
        {tool('stop', t('Stop', 'Berhenti'), () => setLoading(false), !loading)}
        {tool('refresh', t('Refresh', 'Segarkan'), refresh)}
        {tool('home', t('Home', 'Awal'), () => go(HOME))}
        {tool('favorites', t('Favorites', 'Favorit'), () => setShowFavorites((s) => !s), false, showFavorites)}
        {tool('newwindow', t('New Window', 'Jendela Baru'), openOutside, !isWeb(page))}
        <span className={`ie-throbber ${loading ? 'busy' : ''}`} aria-hidden>
          <IEIcon size={30} />
        </span>
      </div>

      <form className="ie-address" onSubmit={submit}>
        <label htmlFor="ie-address">{t('Address', 'Alamat')}</label>
        <input
          id="ie-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onFocus={(e) => e.target.select()}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          placeholder={t('Type a project name, like levra, or an address', 'Ketik nama proyek, misalnya levra, atau sebuah alamat')}
        />
        <button type="submit" className="btn">
          {t('Go', 'Buka')}
        </button>
      </form>

      <div className={`ie-body ${showFavorites ? 'with-favorites' : ''}`}>
        {showFavorites && <Favorites current={page} go={go} close={() => setShowFavorites(false)} />}
        <div className="ie-page sunken">
          {page === HOME && (
            <HomePage
              go={go}
              openStory={(name) => {
                requestProject(name)
                ctx.launch('projects')
              }}
            />
          )}
          {page.startsWith('error:') && <NotFound text={page.slice(6)} />}
          {isWeb(page) && blocksFrames(page) && <Blocked url={page} />}
          {isFramed(page) && (
            <iframe
              key={`${nav.index}-${reloads}`}
              src={page}
              title={hostOf(page)}
              onLoad={() => setLoading(false)}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
        </div>
      </div>

      <div className="ie-status">
        <span className="sunken ie-status-text">{loading ? t(`Opening page ${page}...`, `Membuka halaman ${page}...`) : t('Done', 'Selesai')}</span>
        <span className="sunken ie-progress">{loading && <span />}</span>
        <span className="sunken ie-zone">{isWeb(page) ? '🌐 Internet' : t('💻 My Computer', '💻 Komputer Saya')}</span>
      </div>

      {about && (
        <div className="dialog-backdrop">
          <div className="dialog" role="dialog" aria-modal="true" aria-label={t('About Internet Explorer', 'Tentang Internet Explorer')}>
            <div className="dialog-title">
              <span>{t('About Internet Explorer', 'Tentang Internet Explorer')}</span>
            </div>
            <div className="dialog-body ie-about">
              <IEIcon size={48} />
              <p>
                <b>{t('Internet Explorer 4.0 for wngstnr', 'Internet Explorer 4.0 untuk wngstnr')}</b>
                <br />
                {t(
                  'A tiny browser built into this portfolio to show my projects live. Not affiliated with Microsoft.',
                  'Browser mungil yang tertanam di portofolio ini untuk menampilkan proyek saya secara langsung. Tidak berafiliasi dengan Microsoft.',
                )}
              </p>
              <div className="dialog-actions">
                <button className="btn" onClick={() => setAbout(false)} autoFocus>
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Favorites({ current, go, close }: { current: string; go: (page: string) => void; close: () => void }) {
  const link = (page: string, label: ReactNode, key: string) => (
    <li key={key}>
      <button type="button" className={current === page ? 'active' : ''} onClick={() => go(page)}>
        {label}
      </button>
    </li>
  )
  return (
    <nav className="ie-favorites" aria-label={t('Favorites', 'Favorit')}>
      <div className="ie-favorites-head">
        <span>{t('Favorites', 'Favorit')}</span>
        <span className="controls">
          <button type="button" className="ctl-close" aria-label={t('Close Favorites', 'Tutup Favorit')} onClick={close} />
        </span>
      </div>
      <ul>
        {link(HOME, <><IEIcon size={16} /> wngstnr Home</>, 'home')}
        {folders
          .filter((f) => f.items.some((p) => p.url))
          .map((f) => (
          <li key={f.name}>
            <span className="ie-fav-folder">
              <CategoryFolderIcon badge={f.badge} open size={16} /> {f.name}
            </span>
            <ul>
              {f.items
                .filter((p) => p.url)
                .map((p) => link(p.url!, <><img src={p.logo} alt="" width={16} height={16} /> {p.name}{trophy(p)}</>, p.name))}
            </ul>
          </li>
          ))}
        <li>
          <span className="ie-fav-folder">
            <CategoryFolderIcon open size={16} /> {t('Links', 'Tautan')}
          </span>
          <ul>{profile.links.map((l) => link(l.url, <>🔗 {l.label}</>, l.url))}</ul>
        </li>
      </ul>
    </nav>
  )
}

function HomePage({ go, openStory }: { go: (page: string) => void; openStory: (name: string) => void }) {
  const [visitor, setVisitor] = useState<number | null>(null)
  useEffect(() => {
    visitorNumber().then(setVisitor)
  }, [])
  const open = (url: string) => (e: MouseEvent) => {
    e.preventDefault()
    go(url)
  }
  const live = projects.filter((p) => p.url).length

  return (
    <div className="ie-home">
      <h1>{t('Welcome to wngstnr Home', 'Selamat Datang di wngstnr Home')}</h1>
      <div className="ie-marquee" aria-hidden>
        <span>
          {t(
            `★ ${live} live projects from ${eventCount} hackathons and competitions ★ Click any link to open it right here ★ Sign my guestbook before you leave ★`,
            `★ ${live} proyek live dari ${eventCount} hackathon dan kompetisi ★ Klik tautan mana saja untuk membukanya langsung di sini ★ Isi buku tamu saya sebelum pergi ★`,
          )}
        </span>
      </div>
      <p>
        {t(
          'Hi! This is a tiny web browser inside my portfolio. Every link below opens the real, live project in this window, so you can click around without leaving.',
          'Hai! Ini browser mungil di dalam portofolio saya. Setiap tautan di bawah membuka proyek asli yang sedang live di jendela ini, jadi kamu bisa menjelajah tanpa harus pergi.',
        )}
      </p>
      <p className="ie-note">
        {t(
          <>
            💡 Wallets usually can't connect inside a frame. To try a dApp with your wallet, press <b>New Window</b> on
            the toolbar.
          </>,
          <>
            💡 Wallet biasanya tidak bisa terhubung di dalam frame. Untuk mencoba dApp dengan wallet kamu, tekan{' '}
            <b>Jendela Baru</b> di toolbar.
          </>,
        )}
      </p>
      {folders.map((f) => {
        const items = f.items.filter((p) => p.url)
        if (!items.length) return null
        return (
          <section key={f.name}>
            <h2>
              <CategoryFolderIcon badge={f.badge} size={22} /> {f.name}
            </h2>
            <ul>
              {items.map((p) => (
                <li key={p.name}>
                  <img src={p.logo} alt="" width={18} height={18} />
                  <a href={p.url} onClick={open(p.url!)}>
                    {p.name}
                  </a>
                  {p.awards && <span title={p.awards.join(', ')}>{trophy(p)}</span>}{' '}
                  <span className="ie-host">{hostOf(p.url!)}</span>
                  {blocksFrames(p.url!) && <span className="ie-host"> {t('(opens in a new window)', '(terbuka di jendela baru)')}</span>}
                  <br />
                  <small>
                    {p.tagline}.{' '}
                    <a
                      href="#"
                      className="ie-story"
                      onClick={(e) => {
                        e.preventDefault()
                        openStory(p.name)
                      }}
                    >
                      {t('Read the story', 'Baca ceritanya')} »
                    </a>
                  </small>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <hr />
      <p className="ie-foot">
        {t('Best viewed with Internet Explorer 4.0 at 800 × 600', 'Paling nyaman dilihat dengan Internet Explorer 4.0 pada 800 × 600')}
        {visitor !== null &&
          t(` · You are visitor #${String(visitor).padStart(6, '0')}`, ` · Kamu pengunjung #${String(visitor).padStart(6, '0')}`)}
      </p>
    </div>
  )
}

function Blocked({ url }: { url: string }) {
  return (
    <div className="ie-error">
      <h1>{t('This page cannot be displayed inside a frame', 'Halaman ini tidak dapat ditampilkan di dalam frame')}</h1>
      <p>
        {t(
          <>
            <b>{hostOf(url)}</b> asks browsers not to show it inside another website, so it only opens in its own window.
          </>,
          <>
            <b>{hostOf(url)}</b> meminta browser untuk tidak menampilkannya di dalam situs lain, jadi hanya bisa dibuka di
            jendelanya sendiri.
          </>,
        )}
      </p>
      <p>
        <button type="button" className="btn icon-btn" onClick={() => window.open(url, '_blank', 'noopener')}>
          <BrowserIcon kind="newwindow" size={16} /> {t('Open in New Window', 'Buka di Jendela Baru')}
        </button>
      </p>
      <hr />
      <p className="muted">Internet Explorer</p>
    </div>
  )
}

function NotFound({ text }: { text: string }) {
  return (
    <div className="ie-error">
      <h1>{t('The page cannot be displayed', 'Halaman tidak dapat ditampilkan')}</h1>
      <p>
        {t(<>Internet Explorer cannot find <b>{text}</b>.</>, <>Internet Explorer tidak dapat menemukan <b>{text}</b>.</>)}
      </p>
      <p>
        {t(
          'Try a project name, like levra or tarkam, or a full address, like levra-mon.vercel.app.',
          'Coba nama proyek, misalnya levra atau tarkam, atau alamat lengkap, misalnya levra-mon.vercel.app.',
        )}
      </p>
      <hr />
      <p className="muted">{t('Cannot find server or DNS Error · Internet Explorer', 'Server tidak ditemukan atau Kesalahan DNS · Internet Explorer')}</p>
    </div>
  )
}
