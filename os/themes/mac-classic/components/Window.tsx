import { useRef, type PointerEvent, type ReactNode } from 'react'

const MENU_BAR_H = 28

type Props = {
  title: string
  x: number
  y: number
  width: number
  height: number
  z: number
  focused: boolean
  collapsed: boolean
  onFocus: () => void
  onMove: (x: number, y: number) => void
  onToggleCollapse: () => void
  onClose: () => void
  children: ReactNode
}

export default function Window(props: Props) {
  const drag = useRef<{ dx: number; dy: number } | null>(null)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    drag.current = { dx: e.clientX - props.x, dy: e.clientY - props.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const x = Math.max(-props.width + 80, Math.min(window.innerWidth - 80, e.clientX - drag.current.dx))
    const y = Math.max(MENU_BAR_H, Math.min(window.innerHeight - 40, e.clientY - drag.current.dy))
    props.onMove(x, y)
  }

  const endDrag = () => (drag.current = null)

  return (
    <section
      className={`window ${props.focused ? 'focused' : ''} ${props.collapsed ? 'collapsed' : ''}`}
      style={{ left: props.x, top: props.y, width: props.width, height: props.collapsed ? undefined : props.height, zIndex: props.z }}
      onPointerDown={props.onFocus}
      aria-label={props.title}
    >
      <div
        className="titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={props.onToggleCollapse}
      >
        <button className="box close-box" aria-label="Close" onClick={props.onClose} />
        <span className="stripes">
          <span className="title">{props.title}</span>
        </span>
        <button
          className="box shade-box"
          aria-label={props.collapsed ? 'Expand' : 'Collapse'}
          onClick={props.onToggleCollapse}
        />
      </div>
      {!props.collapsed && <div className="window-body">{props.children}</div>}
    </section>
  )
}
