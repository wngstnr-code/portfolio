import { useEffect, useState } from 'react'
import Window from './components/Window.tsx'
import MenuBar from './components/MenuBar.tsx'
import { HappyComputer } from './components/icons.tsx'
import { appById, desktopApps, type AppDef, type AppId } from './apps/registry.tsx'
import { profile } from './data/profile.ts'

type OpenWindow = { id: AppId; x: number; y: number; z: number; collapsed: boolean }

const BOOT_MS = 2200

function Boot() {
  return (
    <div className="boot">
      <HappyComputer size={96} />
      <div className="boot-box">
        <p className="boot-title">Welcome to {profile.name.split(' ')[0]} OS</p>
        <div className="boot-bar">
          <span style={{ animationDuration: `${BOOT_MS - 400}ms` }} />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [bootKey, setBootKey] = useState(0)
  const [booting, setBooting] = useState(true)
  const [windows, setWindows] = useState<OpenWindow[]>([])
  const [topZ, setTopZ] = useState(1)
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), BOOT_MS)
    return () => clearTimeout(t)
  }, [bootKey])

  const focusedId = windows.filter((w) => !w.collapsed).sort((a, b) => b.z - a.z)[0]?.id ?? null

  const update = (id: AppId, patch: Partial<OpenWindow>) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)))

  const bringToFront = (id: AppId) => {
    const z = topZ + 1
    setTopZ(z)
    update(id, { z })
  }

  const launch = (id: AppId) => {
    const app = appById(id)
    const z = topZ + 1
    setTopZ(z)
    setWindows((ws) => {
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, collapsed: false, z } : w))
      const offset = ws.length * 26
      const x = Math.max(16, (window.innerWidth - app.width) / 2 - 80 + offset)
      const y = Math.max(44, (window.innerHeight - app.height) / 2 - 20 + offset)
      return [...ws, { id, x, y, z, collapsed: false }]
    })
  }

  const restart = () => {
    setWindows([])
    setSelectedIcon(null)
    setBooting(true)
    setBootKey((k) => k + 1)
  }

  // Greet visitors with the About window once booted
  useEffect(() => {
    if (!booting) launch('about')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booting])

  if (booting) return <Boot />

  const desktopIcon = (a: AppDef, className = '') => (
    <button
      className={`icon ${className} ${selectedIcon === a.id ? 'selected' : ''}`}
      onClick={() => setSelectedIcon(a.id)}
      onDoubleClick={() => launch(a.id)}
      onKeyDown={(e) => e.key === 'Enter' && launch(a.id)}
    >
      <span className="glyph">
        <a.Icon />
      </span>
      <span className="label">{a.title}</span>
    </button>
  )

  return (
    <div className="screen">
      <MenuBar
        open={windows}
        focusedId={focusedId}
        onLaunch={launch}
        onCloseFocused={() => focusedId && setWindows((ws) => ws.filter((w) => w.id !== focusedId))}
        onCloseAll={() => setWindows([])}
        onRestart={restart}
      />
      <div className="desktop" onPointerDown={(e) => e.target === e.currentTarget && setSelectedIcon(null)}>
        <ul className="icons">
          {desktopApps.map((a) => (
            <li key={a.id}>{desktopIcon(a)}</li>
          ))}
        </ul>
        {desktopIcon(appById('trash'), 'trash')}

        {windows.map((w) => {
          const app = appById(w.id)
          return (
            <Window
              key={w.id}
              title={app.title}
              x={w.x}
              y={w.y}
              width={app.width}
              height={app.height}
              z={w.z}
              focused={focusedId === w.id}
              collapsed={w.collapsed}
              onFocus={() => focusedId !== w.id && bringToFront(w.id)}
              onMove={(x, y) => update(w.id, { x, y })}
              onToggleCollapse={() => update(w.id, { collapsed: !w.collapsed })}
              onClose={() => setWindows((ws) => ws.filter((o) => o.id !== w.id))}
            >
              {app.render()}
            </Window>
          )
        })}
      </div>
    </div>
  )
}
