import { useRef, type ComponentType, type PointerEvent, type ReactNode } from 'react'
import type { IconProps } from './icons.tsx'
import { t } from '../i18n.ts'

type Props = {
  title: string
  Icon: ComponentType<IconProps>
  x: number
  y: number
  width: number
  height: number
  z: number
  focused: boolean
  maximized: boolean
  canMaximize: boolean
  onFocus: () => void
  onMove: (x: number, y: number) => void
  onMinimize: () => void
  onToggleMaximize: () => void
  onClose: () => void
  children: ReactNode
}

export default function Window(props: Props) {
  const drag = useRef<{ dx: number; dy: number } | null>(null)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (props.maximized || (e.target as HTMLElement).closest('button')) return
    drag.current = { dx: e.clientX - props.x, dy: e.clientY - props.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const x = Math.max(-props.width + 80, Math.min(window.innerWidth - 80, e.clientX - drag.current.dx))
    const y = Math.max(0, Math.min(window.innerHeight - 80, e.clientY - drag.current.dy))
    props.onMove(x, y)
  }

  const endDrag = () => (drag.current = null)

  const style = props.maximized
    ? { left: 0, top: 0, right: 0, bottom: 'var(--taskbar-h)', zIndex: props.z }
    : { left: props.x, top: props.y, width: props.width, height: props.height, zIndex: props.z }

  return (
    <section
      className={`window ${props.focused ? 'focused' : ''}`}
      style={style}
      onPointerDown={props.onFocus}
      aria-label={props.title}
    >
      <div
        className="titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={props.canMaximize ? props.onToggleMaximize : undefined}
      >
        <span className="title">
          <props.Icon size={16} /> {props.title}
        </span>
        <span className="controls">
          <button aria-label={t('Minimize', 'Perkecil')} className="ctl-min" onClick={props.onMinimize} />
          {props.canMaximize && (
            <button
              aria-label={props.maximized ? t('Restore', 'Pulihkan') : t('Maximize', 'Perbesar')}
              className={props.maximized ? 'ctl-restore' : 'ctl-max'}
              onClick={props.onToggleMaximize}
            />
          )}
          <button aria-label={t('Close', 'Tutup')} className="ctl-close" onClick={props.onClose} />
        </span>
      </div>
      <div className="window-body">{props.children}</div>
    </section>
  )
}
