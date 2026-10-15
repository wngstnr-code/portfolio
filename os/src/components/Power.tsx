import { useEffect, useState } from 'react'
import { ComputerIcon, Logo } from './icons.tsx'
import { t } from '../i18n.ts'

export type ShutDownChoice = 'shutdown' | 'restart' | 'dos'

const CHOICES: { id: ShutDownChoice; label: string }[] = [
  { id: 'shutdown', label: t('Shut down the computer?', 'Matikan komputer?') },
  { id: 'restart', label: t('Restart the computer?', 'Mulai ulang komputer?') },
  { id: 'dos', label: t('Restart the computer in MS-DOS mode?', 'Mulai ulang komputer dalam mode MS-DOS?') },
]

// Win95 "Shut Down Windows" dialog over a dithered, dimmed desktop
export function ShutDownDialog({
  onConfirm,
  onCancel,
}: {
  onConfirm: (choice: ShutDownChoice) => void
  onCancel: () => void
}) {
  const [choice, setChoice] = useState<ShutDownChoice>('shutdown')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
      // A focused button already turns Enter into a click
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) onConfirm(choice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choice, onConfirm, onCancel])

  return (
    <div className="shutdown-overlay">
      <section className="window focused shutdown-dialog" role="dialog" aria-label={t('Shut Down wngstnr', 'Matikan wngstnr')}>
        <div className="titlebar">
          <span className="title">{t('Shut Down wngstnr', 'Matikan wngstnr')}</span>
          <span className="controls">
            <button aria-label={t('Close', 'Tutup')} className="ctl-close" onClick={onCancel} />
          </span>
        </div>
        <div className="shutdown-body">
          <ComputerIcon size={48} />
          <fieldset>
            <legend>{t('Are you sure you want to:', 'Apakah Anda yakin ingin:')}</legend>
            {CHOICES.map((c) => (
              <label key={c.id}>
                <input
                  type="radio"
                  name="shutdown-choice"
                  checked={choice === c.id}
                  onChange={() => setChoice(c.id)}
                />
                {c.label}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="shutdown-actions">
          <button className="btn" autoFocus onClick={() => onConfirm(choice)}>
            {t('Yes', 'Ya')}
          </button>
          <button className="btn" onClick={onCancel}>
            {t('No', 'Tidak')}
          </button>
        </div>
      </section>
    </div>
  )
}

// "Please wait" screen; with `crt` it then collapses like a CRT being switched off
export function ShuttingDown({ crt }: { crt: boolean }) {
  return (
    <div className="screen-off">
      <div className={`boot shutting ${crt ? 'crt-off' : ''}`}>
        <div className="boot-logo">
          <ComputerIcon size={96} />
          <p>{t('Please wait while wngstnr shuts down…', 'Harap tunggu, wngstnr sedang dimatikan…')}</p>
        </div>
        <div className="boot-bar">
          <span />
        </div>
      </div>
    </div>
  )
}

export function PoweredOff({ onPowerOn }: { onPowerOn: () => void }) {
  return (
    <button className="screen-off powered-off" onClick={onPowerOn}>
      <span className="power-hint">{t('⏻ click to power on', '⏻ klik untuk menyalakan')}</span>
    </button>
  )
}

// Power-on self test, timed in ms from the moment the screen comes on
const POST_LINES: [number, string][] = [
  [0, 'wngstnr Modular BIOS v1.0, An Energy Star Ally'],
  [0, 'Copyright (C) 2026, Wangsit Nursyahada'],
  [300, ''],
  [300, 'WN-486DX4 CPU at 100MHz'],
  [1700, ''],
  [1800, 'Detecting IDE Primary Master ... PROJECTS.DSK'],
  [2100, 'Detecting IDE Primary Slave  ... SNAKE.EXE'],
  [2400, 'Detecting IDE Secondary Master ... None'],
  [2800, ''],
  [2800, t('Starting wngstnr...', 'Memulai wngstnr...')],
]
const MEM_START = 500
const MEM_END = 1600
const MEM_KB = 65536
export const BIOS_MS = 3400

export function Bios() {
  const [ms, setMs] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const id = setInterval(() => setMs(performance.now() - start), 40)
    return () => clearInterval(id)
  }, [])

  const mem = Math.round((Math.min(1, Math.max(0, (ms - MEM_START) / (MEM_END - MEM_START))) * MEM_KB) / 1024) * 1024
  const lines = POST_LINES.filter(([at]) => ms >= at).map(([, text]) => text)
  // The memory test sits right after the CPU line
  const memLine = ms >= MEM_START ? `Memory Test : ${String(mem).padStart(6)}K${ms >= MEM_END ? ' OK' : ''}` : null

  return (
    <div className="bios">
      <span className="bios-logo">
        <Logo size={72} />
      </span>
      {lines.slice(0, 4).map((l, i) => (
        <p key={i}>{l || ' '}</p>
      ))}
      {memLine && <p>{memLine}</p>}
      {lines.slice(4).map((l, i) => (
        <p key={i + 4}>{l || ' '}</p>
      ))}
      <p className="bios-footer">{t('Press DEL to enter SETUP', 'Tekan DEL untuk masuk SETUP')}</p>
    </div>
  )
}
