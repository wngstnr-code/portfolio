import { useEffect, useState } from 'react'
import { appById, type AppId } from '../apps/registry.tsx'
import { isStandalone } from '../useCompact.ts'
import { LANGS, lang, locale, t, type Lang } from '../i18n.ts'
import { ComputerIcon, GlobeIcon, Logo, RoomIcon } from './icons.tsx'

type Props = {
  open: { id: AppId; minimized: boolean }[]
  focusedId: AppId | null
  onTaskClick: (id: AppId) => void
  onShutDown: () => void
  onLanguage: (lang: Lang) => void
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  return <time>{now.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' })}</time>
}

// "Language ▸" with its flyout. It lives inside the Start menu, so it starts closed every time the menu opens.
function LanguageMenu({ onPick }: { onPick: (lang: Lang) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <li className="has-sub" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <GlobeIcon size={32} /> {t('Language', 'Bahasa')}
        <span className="sub-arrow" aria-hidden>
          ▸
        </span>
      </button>
      {open && (
        <ul className="start-sub raised" role="menu">
          {LANGS.map((l) => (
            <li key={l.id}>
              <button role="menuitemradio" aria-checked={lang === l.id} onClick={() => onPick(l.id)}>
                <span className="check" aria-hidden>
                  {lang === l.id ? '•' : ''}
                </span>
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

export default function Taskbar({ open, focusedId, onTaskClick, onShutDown, onLanguage }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.start-area')) setMenuOpen(false)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [menuOpen])

  const pick = (fn: () => void) => () => {
    fn()
    setMenuOpen(false)
  }

  return (
    <footer className="taskbar">
      <div className="start-area">
        <button
          className={`start raised ${menuOpen ? 'pressed' : ''}`}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <Logo /> Start
        </button>
        {menuOpen && (
          <nav className="start-menu raised" aria-label={t('Start menu', 'Menu Start')}>
            <div className="start-banner">
              <b>wngstnr</b>
            </div>
            {/* Every app already has a desktop icon, so the Start menu only holds system things */}
            <ul>
              <LanguageMenu onPick={(l) => pick(() => onLanguage(l))()} />
              {isStandalone && (
                <li>
                  <a className="start-link" href="/?3d">
                    <RoomIcon size={32} /> {t('View 3D Room', 'Lihat Ruang 3D')}
                  </a>
                </li>
              )}
              <li className="sep" role="separator" />
              <li>
                <button onClick={pick(onShutDown)}>
                  <ComputerIcon size={32} /> {t('Shut Down…', 'Matikan…')}
                </button>
              </li>
            </ul>
          </nav>
        )}
      </div>
      <div className="tasks">
        {open.map((w) => {
          const a = appById(w.id)
          return (
            <button
              key={w.id}
              className={`task raised ${focusedId === w.id ? 'pressed' : ''}`}
              onClick={() => onTaskClick(w.id)}
            >
              <a.Icon size={16} /> <span>{a.title}</span>
            </button>
          )
        })}
      </div>
      <div className="tray sunken">
        <Clock />
      </div>
    </footer>
  )
}
