import { useEffect, useState } from 'react'
import Window from './components/Window.tsx'
import Taskbar from './components/Taskbar.tsx'
import { ComputerIcon } from './components/icons.tsx'
import { apps, appById, type AppId } from './apps/registry.tsx'
import { useCompact } from './useCompact.ts'
import { visitorNumber } from './guestbook.ts'

type OpenWindow = { id: AppId; x: number; y: number; z: number; minimized: boolean; maximized: boolean }
type Phase = 'booting' | 'desktop' | 'shutdown'

const BOOT_MS = 2400

function Boot() {
  return (
    <div className="boot">
      <div className="boot-logo">
        <ComputerIcon size={96} />
        <p>
          <b>wngstnr</b>
        </p>
      </div>
      <div className="boot-bar">
        <span style={{ animationDuration: `${BOOT_MS}ms` }} />
      </div>
    </div>
  )
}

function ShutDown({ onRestart }: { onRestart: () => void }) {
  return (
    <button className="shutdown" onClick={onRestart}>
      <span>It's now safe to turn off</span>
      <span>your computer.</span>
      <small>(or click anywhere to start again)</small>
    </button>
  )
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('booting')
  const [windows, setWindows] = useState<OpenWindow[]>([])
  const [topZ, setTopZ] = useState(1)
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null)
  const compact = useCompact()

  useEffect(() => {
    if (phase !== 'booting') return
    const t = setTimeout(() => setPhase('desktop'), BOOT_MS)
    return () => clearTimeout(t)
  }, [phase])

  const focusedId = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null

  const update = (id: AppId, patch: Partial<OpenWindow>) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)))

  const bringToFront = (id: AppId, patch: Partial<OpenWindow> = {}) => {
    const z = topZ + 1
    setTopZ(z)
    update(id, { ...patch, z })
  }

  const launch = (id: AppId) => {
    const app = appById(id)
    const z = topZ + 1
    setTopZ(z)
    setWindows((ws) => {
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, minimized: false, z } : w))
      const offset = ws.length * 28
      const x = Math.max(16, (window.innerWidth - app.width) / 2 + offset)
      const y = Math.max(16, (window.innerHeight - 40 - app.height) / 2 - 20 + offset)
      return [...ws, { id, x, y, z, minimized: false, maximized: false }]
    })
  }

  const onTaskClick = (id: AppId) => {
    const w = windows.find((w) => w.id === id)!
    if (focusedId === id && !w.minimized) update(id, { minimized: true })
    else bringToFront(id, { minimized: false })
  }

  const shutDown = () => {
    setWindows([])
    setSelectedIcon(null)
    setPhase('shutdown')
  }

  // Greet visitors with the About window once booted
  useEffect(() => {
    if (phase === 'desktop') {
      launch('about')
      // Count this visit once per session (shown in the Guestbook)
      visitorNumber()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase === 'booting') return <Boot />
  if (phase === 'shutdown') return <ShutDown onRestart={() => setPhase('booting')} />

  return (
    <div className="desktop" onPointerDown={(e) => e.target === e.currentTarget && setSelectedIcon(null)}>
      <ul className="icons">
        {apps.map((a) => (
          <li key={a.id}>
            <button
              className={`icon ${selectedIcon === a.id ? 'selected' : ''}`}
              onClick={() => (compact ? launch(a.id) : setSelectedIcon(a.id))}
              onDoubleClick={() => launch(a.id)}
              onKeyDown={(e) => e.key === 'Enter' && launch(a.id)}
            >
              <span className="glyph">
                <a.Icon size={40} />
              </span>
              <span className="label">{a.title}</span>
            </button>
          </li>
        ))}
      </ul>

      {windows.map((w) => {
        if (w.minimized) return null
        const app = appById(w.id)
        return (
          <Window
            key={w.id}
            title={app.title}
            Icon={app.Icon}
            x={w.x}
            y={w.y}
            width={app.width}
            height={app.height}
            z={w.z}
            focused={focusedId === w.id}
            maximized={compact || w.maximized}
            canMaximize={!compact}
            onFocus={() => focusedId !== w.id && bringToFront(w.id)}
            onMove={(x, y) => update(w.id, { x, y })}
            onMinimize={() => update(w.id, { minimized: true })}
            onToggleMaximize={() => update(w.id, { maximized: !w.maximized })}
            onClose={() => setWindows((ws) => ws.filter((o) => o.id !== w.id))}
          >
            {app.render({ launch, close: () => setWindows((ws) => ws.filter((o) => o.id !== w.id)) })}
          </Window>
        )
      })}

      <Taskbar
        open={windows}
        focusedId={focusedId}
        onLaunch={launch}
        onTaskClick={onTaskClick}
        onShutDown={shutDown}
      />
    </div>
  )
}
