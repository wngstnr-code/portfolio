import { useEffect, useState } from 'react'
import { appById, programApps, type AppId } from '../apps/registry.tsx'
import { profile } from '../data/profile.ts'
import { isStandalone } from '../useCompact.ts'
import { ComputerIcon, Logo, RoomIcon } from './icons.tsx'

type Props = {
  open: { id: AppId; minimized: boolean }[]
  focusedId: AppId | null
  onLaunch: (id: AppId) => void
  onTaskClick: (id: AppId) => void
  onShutDown: () => void
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  return <time>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
}

export default function Taskbar({ open, focusedId, onLaunch, onTaskClick, onShutDown }: Props) {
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
          <nav className="start-menu raised" aria-label="Start menu">
            <div className="start-banner">
              <b>{profile.name.split(' ')[0]}</b>95
            </div>
            <ul>
              {programApps.map((a) => (
                <li key={a.id}>
                  <button onClick={pick(() => onLaunch(a.id))}>
                    <a.Icon size={32} /> {a.title}
                  </button>
                </li>
              ))}
              <li className="sep" role="separator" />
              {isStandalone && (
                <li>
                  <a className="start-link" href="/?3d">
                    <RoomIcon size={32} /> View 3D Room
                  </a>
                </li>
              )}
              <li>
                <button onClick={pick(onShutDown)}>
                  <ComputerIcon size={32} /> Shut Down…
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
