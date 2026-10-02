import { useEffect, useState, type ReactNode } from 'react'
import { appById, desktopApps, type AppId } from '../apps/registry.tsx'
import { Logo } from './icons.tsx'

type Item = { label: string; onSelect: () => void; checked?: boolean; disabled?: boolean } | 'separator'
type Menu = { id: string; label: ReactNode; ariaLabel?: string; items: Item[] }

type Props = {
  open: { id: AppId; collapsed: boolean }[]
  focusedId: AppId | null
  onLaunch: (id: AppId) => void
  onCloseFocused: () => void
  onCloseAll: () => void
  onRestart: () => void
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])
  return <time>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
}

export default function MenuBar({ open, focusedId, onLaunch, onCloseFocused, onCloseAll, onRestart }: Props) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!active) return
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.menubar')) setActive(null)
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [active])

  const menus: Menu[] = [
    {
      id: 'logo',
      label: <Logo />,
      ariaLabel: 'System menu',
      items: [
        { label: 'About This Portfolio…', onSelect: () => onLaunch('about') },
        'separator',
        ...desktopApps.map((a) => ({ label: a.title, onSelect: () => onLaunch(a.id) })),
      ],
    },
    {
      id: 'file',
      label: 'File',
      items: [
        ...desktopApps.map((a) => ({ label: `Open ${a.title}`, onSelect: () => onLaunch(a.id) })),
        'separator',
        { label: 'Close Window', onSelect: onCloseFocused, disabled: !focusedId },
      ],
    },
    {
      id: 'window',
      label: 'Window',
      items: open.length
        ? open.map((w) => ({
            label: appById(w.id).title + (w.collapsed ? ' (collapsed)' : ''),
            checked: w.id === focusedId,
            onSelect: () => onLaunch(w.id),
          }))
        : [{ label: 'No open windows', onSelect: () => {}, disabled: true }],
    },
    {
      id: 'special',
      label: 'Special',
      items: [
        { label: 'Empty Trash…', onSelect: () => onLaunch('trash') },
        { label: 'Clean Up Desktop', onSelect: onCloseAll, disabled: open.length === 0 },
        'separator',
        { label: 'Restart', onSelect: onRestart },
      ],
    },
  ]

  return (
    <header className="menubar">
      <nav className="menus">
        {menus.map((m) => (
          <div key={m.id} className="menu">
            <button
              className={`menu-title ${active === m.id ? 'open' : ''}`}
              aria-label={m.ariaLabel}
              aria-expanded={active === m.id}
              onPointerDown={(e) => {
                e.preventDefault()
                setActive(active === m.id ? null : m.id)
              }}
              onPointerEnter={() => active && setActive(m.id)}
            >
              {m.label}
            </button>
            {active === m.id && (
              <ul className="dropdown" role="menu">
                {m.items.map((item, i) =>
                  item === 'separator' ? (
                    <li key={i} className="sep" role="separator" />
                  ) : (
                    <li key={i}>
                      <button
                        role="menuitem"
                        disabled={item.disabled}
                        onClick={() => {
                          item.onSelect()
                          setActive(null)
                        }}
                      >
                        <span className="check">{item.checked ? '✓' : ''}</span>
                        {item.label}
                      </button>
                    </li>
                  ),
                )}
              </ul>
            )}
          </div>
        ))}
      </nav>
      <div className="menubar-right">
        <Clock />
        <span className="app-indicator">{focusedId ? appById(focusedId).title : 'Finder'}</span>
      </div>
    </header>
  )
}
