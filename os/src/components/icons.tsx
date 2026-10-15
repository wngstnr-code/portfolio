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

export type FolderBadge = 'chart' | 'shield' | 'people' | 'gold' | 'network'

// A project category folder: open or closed, with an optional badge on the front
export function CategoryFolderIcon({ open, badge, ...p }: IconProps & { open?: boolean; badge?: FolderBadge }) {
  return (
    <Svg {...p}>
      {open ? (
        <>
          <path d="M2 7h10l2 3h13v4H2z" fill="#c8a400" stroke="#000" />
          <path d="M2 27l5-13h24l-5 13z" fill="#ffe14a" stroke="#000" />
          <path d="M8 15h22" stroke="#fff" />
        </>
      ) : (
        <>
          <path d="M2 7h10l2 3h15v17H2z" fill="#c8a400" stroke="#000" />
          <path d="M2 12h27v15H2z" fill="#ffe14a" stroke="#000" />
          <path d="M3 13h25" stroke="#fff" />
        </>
      )}
      {badge === 'chart' && (
        <>
          <path d="M16 15h15v15H16z" fill="#fff" stroke="#000" />
          <path d="M18 27h2v-3h-2zM22 27h2v-6h-2zM26 27h2v-9h-2z" fill="#008000" stroke="#008000" />
          <path d="M18 22l4-4 3 2 4-4" fill="none" stroke="#c00000" strokeWidth="1.5" />
        </>
      )}
      {badge === 'shield' && (
        <>
          <path d="M17 15h13v6c0 5-3 8-6.5 9.5C20 29 17 26 17 21z" fill="#fff" stroke="#000" />
          <path d="M19.5 22l3 3 5-6" fill="none" stroke="#008000" strokeWidth="2" />
        </>
      )}
      {badge === 'people' && (
        <>
          <circle cx="20" cy="19" r="2.5" fill="#ffcc99" stroke="#000" />
          <path d="M16 29c0-3.5 1.8-5 4-5s4 1.5 4 5z" fill="#000080" stroke="#000" />
          <circle cx="27" cy="18" r="2.5" fill="#ffcc99" stroke="#000" />
          <path d="M23 29c0-4 1.8-6 4-6s4 2 4 6z" fill="#c00000" stroke="#000" />
        </>
      )}
      {badge === 'gold' && (
        <>
          <path d="M16 29l2-5h11l2 5z" fill="#ffd700" stroke="#000" />
          <path d="M19 24l1.5-4h6l1.5 4z" fill="#ffd700" stroke="#000" />
          <path d="M18 27h3M21 22h2" stroke="#fff" />
        </>
      )}
      {badge === 'network' && (
        <>
          <path d="M16 15h15v15H16z" fill="#fff" stroke="#000" />
          <path d="M19 19l5 3.5-5 4.5M24 22.5h4.5M19 19v8" fill="none" stroke="#808080" />
          <path d="M17.5 17.5h3v3h-3zM17.5 25.5h3v3h-3zM22.5 21h3v3h-3zM27 21h3v3h-3z" fill="#008080" stroke="#000" />
        </>
      )}
    </Svg>
  )
}

export type LinkKind = 'site' | 'source' | 'video' | 'contract' | 'doc' | 'other'

// Small icons for the link buttons on a project page
export function LinkIcon({ kind, ...p }: IconProps & { kind: LinkKind }) {
  return (
    <Svg {...p}>
      {kind === 'site' && (
        <>
          <circle cx="16" cy="16" r="13" fill="#0000c0" stroke="#000" />
          <path d="M8 8c4 1 5 4 3 7s0 5 3 6l-2 5c-5-2-8-7-7-13zM18 4c2 3 7 2 8 6s-4 3-4 7 3 3 5 2c-1 4-3 7-6 9 0-4 1-6-1-8s-5-1-4-5 3-4 1-8z" fill="#00a000" />
          <ellipse cx="16" cy="16" rx="6" ry="13" fill="none" stroke="#fff" />
          <path d="M3 16h26" stroke="#fff" />
        </>
      )}
      {kind === 'source' && (
        <>
          <path d="M3 3h23l3 3v23H3z" fill="#000080" stroke="#000" />
          <path d="M8 3h14v9H8z" fill="#c0c0c0" stroke="#000" />
          <path d="M17 5h3v5h-3z" fill="#000080" />
          <path d="M7 17h18v12H7z" fill="#fff" stroke="#000" />
          <path d="M9 21h14M9 25h10" stroke="#808080" />
        </>
      )}
      {kind === 'video' && (
        <>
          <path d="M3 6h26v20H3z" fill="#000" stroke="#000" />
          <path d="M5 8h2v2H5zM5 15h2v2H5zM5 22h2v2H5zM25 8h2v2h-2zM25 15h2v2h-2zM25 22h2v2h-2z" fill="#fff" />
          <path d="M9 8h14v16H9z" fill="#008080" />
          <path d="M13 11l7 5-7 5z" fill="#fff" />
        </>
      )}
      {kind === 'contract' && (
        <>
          <path d="M5 2h18v25H5z" fill="#fff" stroke="#000" />
          <path d="M8 7h12M8 11h12M8 15h8" stroke="#808080" />
          <path d="M17 26l-2 5 4-2 4 2-2-5z" fill="#c00000" stroke="#000" />
          <circle cx="20" cy="22" r="5" fill="#c00000" stroke="#000" />
          <circle cx="20" cy="22" r="2" fill="#ffd700" />
        </>
      )}
      {kind === 'doc' && (
        <>
          <path d="M6 2h14l6 6v22H6z" fill="#fff" stroke="#000" />
          <path d="M20 2v6h6" fill="#c0c0c0" stroke="#000" />
          <path d="M9 13h14M9 17h14M9 21h14M9 25h9" stroke="#000080" />
        </>
      )}
      {kind === 'other' && (
        <>
          <path d="M4 4h24v24H4z" fill="#fff" stroke="#000" />
          <path d="M9 23c0-7 4-10 10-10v-4l7 6.5-7 6.5v-4c-4 0-7 1-10 5z" fill="#000" />
        </>
      )}
    </Svg>
  )
}

export type SocialKind = 'github' | 'linkedin' | 'x'

// Brand marks for the Contact window. GitHub's is the Octicons mark-github (MIT).
export function SocialIcon({ kind, size = 32 }: IconProps & { kind: SocialKind }) {
  if (kind === 'github')
    return (
      <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden>
        <path
          fill="#000"
          d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
        />
      </svg>
    )
  if (kind === 'x')
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
        <path
          fill="#000"
          d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
        />
      </svg>
    )
  return (
    <Svg size={size}>
      <path d="M2 2h28v28H2z" fill="#0a66c2" stroke="#000" />
      <path d="M7 7h4v4H7zM7 13h4v12H7zM14 13h4v12h-4zM18 13h5v4h-5zM21 15h4v10h-4z" fill="#fff" />
    </Svg>
  )
}

// A game controller
export function GamesIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path
        d="M8 9h16c3 0 4.6 2.6 5.1 6l1.2 7c.5 3-2.2 4.6-4.2 2.6L22 21H10l-4.1 3.6c-2 2-4.7.4-4.2-2.6l1.2-7C3.4 11.6 5 9 8 9z"
        fill="#c0c0c0"
        stroke="#000"
      />
      <path d="M8 10.5h16" stroke="#fff" />
      <path d="M8 13h3v3h3v3h-3v3H8v-3H5v-3h3z" fill="#000" />
      <circle cx="23" cy="14.5" r="2" fill="#c00000" stroke="#000" />
      <circle cx="26.5" cy="18" r="2" fill="#0000c0" stroke="#000" />
      <path d="M14 13h1.6v1.4H14zM16.4 13H18v1.4h-1.6z" fill="#404040" />
    </Svg>
  )
}

export function IEIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 27C2 22 6 12 16 7c9-4 15-3 13 3" fill="none" stroke="#ffd700" strokeWidth="2.5" />
      <circle cx="16" cy="17" r="9" fill="#1e5aff" stroke="#000" />
      <path d="M11 17h10.5c0-3.5-2.5-5.5-5.5-5.5S10.5 14 10.5 17.5s2.5 6 5.5 6c2.2 0 4-1 5-2.8" fill="none" stroke="#fff" strokeWidth="2.6" />
      <path d="M27 9c3 5-1 15-11 20" fill="none" stroke="#ffd700" strokeWidth="2.5" />
    </Svg>
  )
}

export type BrowserButton = 'back' | 'forward' | 'stop' | 'refresh' | 'home' | 'favorites' | 'newwindow'

// Toolbar icons for Internet Explorer
export function BrowserIcon({ kind, ...p }: IconProps & { kind: BrowserButton }) {
  return (
    <Svg {...p}>
      {kind === 'back' && <path d="M4 16l11-10v6h13v8H15v6z" fill="#00a000" stroke="#000" />}
      {kind === 'forward' && <path d="M28 16L17 6v6H4v8h13v6z" fill="#00a000" stroke="#000" />}
      {kind === 'stop' && (
        <>
          <path d="M10 3h12l7 7v12l-7 7H10l-7-7V10z" fill="#c00000" stroke="#000" />
          <path d="M11 11l10 10M21 11L11 21" stroke="#fff" strokeWidth="3" />
        </>
      )}
      {kind === 'refresh' && (
        <>
          <path d="M25 13a10 10 0 1 0 0 7" fill="none" stroke="#00a000" strokeWidth="4" />
          <path d="M20 13h9V4z" fill="#00a000" stroke="#000" />
        </>
      )}
      {kind === 'home' && (
        <>
          <path d="M3 16L16 4l13 12" fill="none" stroke="#000" strokeWidth="2" />
          <path d="M7 14v14h7v-8h4v8h7V14L16 6z" fill="#ffe14a" stroke="#000" />
          <path d="M7 14L16 6l9 8" fill="none" stroke="#c00000" strokeWidth="2" />
        </>
      )}
      {kind === 'favorites' && (
        <path d="M16 3l3.9 8.2 9 1.1-6.6 6.2 1.7 8.9L16 23l-8 4.4 1.7-8.9-6.6-6.2 9-1.1z" fill="#ffd700" stroke="#000" />
      )}
      {kind === 'newwindow' && (
        <>
          <path d="M3 8h20v20H3z" fill="#fff" stroke="#000" />
          <path d="M3 8h20v4H3z" fill="#000080" />
          <path d="M18 3h11v11M29 3L16 16" fill="none" stroke="#000" strokeWidth="2.5" />
        </>
      )}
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

export function GlobeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="16" cy="16" r="12" fill="#0000ff" stroke="#000" />
      <path d="M9 9h5v3h-2v4H8v-3zM17 6h4l3 3v3h-3l-2 3h-3v-4l2-2zM14 18h5l2 3-2 4h-3l-1-3h-1zM23 16h3v3l-2 2z" fill="#008000" />
      <ellipse cx="16" cy="16" rx="5" ry="12" fill="none" stroke="#fff" strokeOpacity=".5" />
      <path d="M4 16h24M6 10h20M6 22h20" stroke="#fff" strokeOpacity=".5" />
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
