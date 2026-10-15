import { useEffect, useRef, useState } from 'react'
import Window from './components/Window.tsx'
import Taskbar from './components/Taskbar.tsx'
import { ComputerIcon } from './components/icons.tsx'
import { appById, desktopApps, type AppId } from './apps/registry.tsx'
import { useCompact } from './useCompact.ts'
import { visitorNumber } from './guestbook.ts'
import { notifyParent } from './bridge.ts'
import { lang, saveLang, type Lang } from './i18n.ts'
import { Bios, BIOS_MS, PoweredOff, ShutDownDialog, ShuttingDown, type ShutDownChoice } from './components/Power.tsx'

type OpenWindow = { id: AppId; x: number; y: number; z: number; minimized: boolean; maximized: boolean }
type Phase = 'bios' | 'booting' | 'desktop' | 'closing' | 'crt-off' | 'off'

const BOOT_MS = 2400
// "Please wait…" screen, then the CRT collapse animation
const CLOSING_MS = 2200
const CRT_OFF_MS = 700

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

export default function App() {
  const [phase, setPhase] = useState<Phase>('booting')
  const [windows, setWindows] = useState<OpenWindow[]>([])
  const [topZ, setTopZ] = useState(1)
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  // What to do once the "Please wait…" screen is done
  const afterClosing = useRef<ShutDownChoice>('shutdown')
  // Set when a language change should reload the OS instead of rebooting it
  const relaunch = useRef(false)
  const compact = useCompact()

  // Each timed phase moves on to the next one
  useEffect(() => {
    // A language switch restarts by reloading, so every module picks up the new strings
    if (phase === 'closing' && relaunch.current) {
      const t = setTimeout(() => window.location.reload(), CLOSING_MS)
      return () => clearTimeout(t)
    }
    const next: Partial<Record<Phase, [Phase, number]>> = {
      bios: ['booting', BIOS_MS],
      booting: ['desktop', BOOT_MS],
      closing: [afterClosing.current === 'shutdown' ? 'crt-off' : 'bios', CLOSING_MS],
      'crt-off': ['off', CRT_OFF_MS],
    }
    const step = next[phase]
    if (!step) return
    const t = setTimeout(() => setPhase(step[0]), step[1])
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase === 'bios') notifyParent('post')
    if (phase === 'off') notifyParent('off')
  }, [phase])

  const focusedId = windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0]?.id ?? null

  const update = (id: AppId, patch: Partial<OpenWindow>) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? { ...w, ...patch } : w)))

  const bringToFront = (id: AppId, patch: Partial<OpenWindow> = {}) => {
    const z = topZ + 1
    setTopZ(z)
    update(id, { ...patch, z })
  }

  const launch = (id: AppId, maximized = false) => {
    const app = appById(id)
    const z = topZ + 1
    setTopZ(z)
    setWindows((ws) => {
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, minimized: false, z } : w))
      const offset = ws.length * 28
      const x = Math.max(16, (window.innerWidth - app.width) / 2 + offset)
      const y = Math.max(16, (window.innerHeight - 40 - app.height) / 2 - 20 + offset)
      return [...ws, { id, x, y, z, minimized: false, maximized }]
    })
  }

  const closeApp = (id: AppId) => setWindows((ws) => ws.filter((o) => o.id !== id))

  const onTaskClick = (id: AppId) => {
    const w = windows.find((w) => w.id === id)!
    if (focusedId === id && !w.minimized) update(id, { minimized: true })
    else bringToFront(id, { minimized: false })
  }

  const shutDown = (choice: ShutDownChoice) => {
    afterClosing.current = choice
    setDialogOpen(false)
    setWindows([])
    setSelectedIcon(null)
    setPhase('closing')
    notifyParent(choice === 'shutdown' ? 'shutdown' : 'restart')
  }

  const switchLanguage = (l: Lang) => {
    if (l === lang) return
    saveLang(l)
    relaunch.current = true
    shutDown('restart')
  }

  const powerOn = () => {
    afterClosing.current = 'restart'
    setPhase('bios')
    notifyParent('on')
  }

  // Greet visitors with the About window once booted, or the MS-DOS Prompt when
  // restarted in MS-DOS mode
  useEffect(() => {
    if (phase === 'desktop') {
      if (afterClosing.current === 'dos') launch('terminal', true)
      else launch('about')
      // Count this visit once per session (shown in the Guestbook)
      visitorNumber()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  if (phase === 'bios') return <Bios />
  if (phase === 'booting') return <Boot />
  if (phase === 'closing' || phase === 'crt-off') return <ShuttingDown crt={phase === 'crt-off'} />
  if (phase === 'off') return <PoweredOff onPowerOn={powerOn} />

  return (
    <div className="desktop" onPointerDown={(e) => e.target === e.currentTarget && setSelectedIcon(null)}>
      <ul className="icons">
        {desktopApps.map((a) => (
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
            {app.render({
              launch,
              close: () => closeApp(w.id),
              windows: windows.map((o) => ({ id: o.id, title: appById(o.id).title, minimized: o.minimized })),
              closeApp,
              focused: focusedId === w.id,
            })}
          </Window>
        )
      })}

      <Taskbar
        open={windows}
        focusedId={focusedId}
        onTaskClick={onTaskClick}
        onShutDown={() => setDialogOpen(true)}
        onLanguage={switchLanguage}
      />

      {dialogOpen && <ShutDownDialog onConfirm={shutDown} onCancel={() => setDialogOpen(false)} />}
    </div>
  )
}
