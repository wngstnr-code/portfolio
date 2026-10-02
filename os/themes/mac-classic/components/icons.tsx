// 1-bit style desktop icons, drawn on a 32x32 grid.
import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 32 32',
  width: 48,
  height: 48,
  shapeRendering: 'crispEdges',
  fill: '#fff',
  stroke: '#000',
  strokeWidth: 1.5,
  'aria-hidden': true,
}

export type IconProps = { size?: number }

export function FolderIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M3 8h10l2 3h14v16H3z" />
      <path d="M3 13h26" />
    </svg>
  )
}

export function DocIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M7 3h13l6 6v20H7z" />
      <path d="M20 3v6h6" />
      <path d="M11 14h11M11 18h11M11 22h8" />
    </svg>
  )
}

export function PersonIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <rect x="4" y="3" width="24" height="26" />
      <circle cx="16" cy="12" r="4.5" />
      <path d="M8 26c1-5 4-7 8-7s7 2 8 7" />
    </svg>
  )
}

export function BriefcaseIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M12 9V6h8v3" fill="none" />
      <rect x="3" y="9" width="26" height="18" />
      <path d="M3 16h26" />
      <rect x="14" y="14" width="4" height="4" fill="#000" />
    </svg>
  )
}

export function MailIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <rect x="3" y="7" width="26" height="18" />
      <path d="M3 7l13 10 13-10" fill="none" />
    </svg>
  )
}

export function TrashIcon({ size = 48 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <path d="M7 9h18l-2 20H9z" />
      <path d="M5 6h22v3H5zM13 6V4h6v2" />
      <path d="M12 12v14M16 12v14M20 12v14" />
    </svg>
  )
}

export function HappyComputer({ size = 96 }: IconProps) {
  return (
    <svg {...base} width={size} height={size}>
      <rect x="6" y="2" width="20" height="26" />
      <rect x="9" y="5" width="14" height="11" />
      <path d="M13 9v2M19 9v2M13 13c2 1.5 4 1.5 6 0" fill="none" />
      <path d="M10 22h5" />
      <path d="M6 28h20v2H6z" fill="#000" />
    </svg>
  )
}

// Personal logo for the menu bar (stands in for the classic rainbow logo)
export function Logo() {
  return (
    <svg viewBox="0 0 20 20" width={20} height={20} shapeRendering="crispEdges" aria-hidden>
      <defs>
        <clipPath id="logo-clip">
          <path d="M2 3h3l2 9 3-9h0l3 9 2-9h3l-4 14h-2l-2-7-2 7H6z" />
        </clipPath>
      </defs>
      <g clipPath="url(#logo-clip)">
        <rect y="0" width="20" height="4" fill="#61bb46" />
        <rect y="4" width="20" height="3" fill="#fdb827" />
        <rect y="7" width="20" height="3" fill="#f5821f" />
        <rect y="10" width="20" height="3" fill="#e03a3e" />
        <rect y="13" width="20" height="3" fill="#963d97" />
        <rect y="16" width="20" height="4" fill="#009ddc" />
      </g>
    </svg>
  )
}
