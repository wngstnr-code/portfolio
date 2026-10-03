// Pixel-style desktop icons in the 16-colour Windows 95 palette, drawn on a 32x32 grid.
import type { ReactNode } from 'react'

export type IconProps = { size?: number }

function Svg({ size = 32, children }: IconProps & { children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} shapeRendering="crispEdges" aria-hidden>
      {children}
    </svg>
  )
}

export function FolderIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 7h10l2 3h15v17H2z" fill="#c8a400" stroke="#000" />
      <path d="M2 12h27v15H2z" fill="#ffe14a" stroke="#000" />
      <path d="M3 13h25" stroke="#fff" />
    </Svg>
  )
}

export function PersonIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3" y="4" width="26" height="22" fill="#fff" stroke="#000" />
      <rect x="3" y="4" width="26" height="4" fill="#000080" />
      <circle cx="11" cy="15" r="3.5" fill="#ffcc99" stroke="#000" />
      <path d="M5.5 24c.5-3 2.5-4.5 5.5-4.5s5 1.5 5.5 4.5z" fill="#008080" stroke="#000" />
      <path d="M19 13h7M19 17h7M19 21h5" stroke="#808080" strokeWidth="1.5" />
    </Svg>
  )
}

export function BriefcaseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 9V5h8v4" fill="none" stroke="#000" strokeWidth="2" />
      <rect x="2" y="9" width="28" height="18" fill="#a0522d" stroke="#000" />
      <path d="M3 10h26" stroke="#d2884f" />
      <path d="M2 17h28" stroke="#000" />
      <rect x="14" y="15" width="4" height="4" fill="#ffe14a" stroke="#000" />
    </Svg>
  )
}

export function MailIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2" y="7" width="28" height="19" fill="#fff" stroke="#000" />
      <path d="M2 7l14 11 14-11" fill="#dfdfdf" stroke="#000" />
      <rect x="23" y="9" width="5" height="5" fill="#ff0000" />
    </Svg>
  )
}

export function RecycleBinIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M7 9h18l-2 20H9z" fill="#dfdfdf" stroke="#000" />
      <path d="M5 6h22v3H5z" fill="#c0c0c0" stroke="#000" />
      <path d="M13 6V4h6v2" fill="none" stroke="#000" />
      <path d="M12 12v14M16 12v14M20 12v14" stroke="#808080" />
      <path d="M13 17l3-3 3 3M16 14v6" fill="none" stroke="#008000" strokeWidth="1.5" />
    </Svg>
  )
}

export function ComputerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4" y="3" width="24" height="18" fill="#c0c0c0" stroke="#000" />
      <rect x="7" y="6" width="18" height="12" fill="#008080" stroke="#808080" />
      <path d="M9 8h6" stroke="#fff" />
      <rect x="11" y="21" width="10" height="3" fill="#808080" stroke="#000" />
      <rect x="4" y="24" width="24" height="5" fill="#c0c0c0" stroke="#000" />
      <path d="M20 26h5" stroke="#008000" />
    </Svg>
  )
}

export function TerminalIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2" y="4" width="28" height="24" fill="#c0c0c0" stroke="#000" />
      <rect x="2" y="4" width="28" height="4" fill="#000080" />
      <rect x="4" y="10" width="24" height="16" fill="#000" />
      <path d="M7 14l4 3-4 3" fill="none" stroke="#c0c0c0" strokeWidth="1.6" />
      <path d="M13 21h6" stroke="#c0c0c0" strokeWidth="1.6" />
    </Svg>
  )
}

export function BookIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 4h20v24H5z" fill="#800000" stroke="#000" />
      <path d="M8 4v24" stroke="#400000" strokeWidth="2" />
      <rect x="12" y="8" width="10" height="6" fill="#ffe14a" stroke="#000" />
      <path d="M25 6h2v22H8" fill="none" stroke="#fff" />
      <path d="M14 20l6-6 2 2-6 6h-2z" fill="#fff" stroke="#000" />
    </Svg>
  )
}

export function TaskManagerIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2" y="4" width="28" height="22" fill="#c0c0c0" stroke="#000" />
      <rect x="2" y="4" width="28" height="4" fill="#000080" />
      <rect x="5" y="11" width="22" height="12" fill="#000" />
      <path d="M6 20l4-3 3 2 4-6 3 3 3-4 3 2" fill="none" stroke="#00ff00" strokeWidth="1.5" />
      <rect x="9" y="26" width="14" height="3" fill="#808080" stroke="#000" />
    </Svg>
  )
}

export function MineIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2" y="2" width="28" height="28" fill="#c0c0c0" stroke="#808080" />
      <path d="M16 5v22M5 16h22M8.5 8.5l15 15M23.5 8.5l-15 15" stroke="#000" strokeWidth="2" />
      <circle cx="16" cy="16" r="8" fill="#000" />
      <rect x="12" y="12" width="3" height="3" fill="#fff" />
    </Svg>
  )
}

export function SnakeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="2" y="2" width="28" height="28" fill="#9ead86" stroke="#000" />
      <path d="M7 24h8v-8h10V8" fill="none" stroke="#2b331a" strokeWidth="4" strokeLinejoin="miter" />
      <rect x="23" y="5" width="4" height="4" fill="#2b331a" />
      <rect x="24" y="6" width="1" height="1" fill="#9ead86" />
      <rect x="7" y="8" width="4" height="4" fill="#c00000" />
    </Svg>
  )
}

export function RoomIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M2 10l14-7 14 7v18H2z" fill="#dfdfdf" stroke="#000" />
      <rect x="6" y="18" width="20" height="3" fill="#a0522d" stroke="#000" />
      <rect x="12" y="11" width="8" height="7" fill="#c0c0c0" stroke="#000" />
      <rect x="13" y="12" width="6" height="4" fill="#008080" />
      <path d="M8 21v6M24 21v6" stroke="#000" strokeWidth="1.5" />
    </Svg>
  )
}

// Personal logo for the Start button (stands in for a vendor logo)
export function Logo({ size = 20 }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <rect width="32" height="32" rx="6" fill="#0b0b0b" />
      {/* W runs into N: the W's last stroke doubles as the N's first stem */}
      <polyline
        points="5.6,8.85 9.5,23.15 13.4,13.4 17.3,23.15 17.3,8.85 26.4,23.15 26.4,8.85"
        fill="none"
        stroke="#fff"
        strokeWidth="3.1"
        strokeLinejoin="bevel"
        strokeLinecap="square"
      />
    </svg>
  )
}
