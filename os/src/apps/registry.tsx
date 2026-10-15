import type { ComponentType, ReactNode } from 'react'
import About from './About.tsx'
import Projects from './Projects.tsx'
import Experience from './Experience.tsx'
import Contact from './Contact.tsx'
import RecycleBin from './RecycleBin.tsx'
import Terminal from './Terminal.tsx'
import TaskManager from './TaskManager.tsx'
import Minesweeper from './Minesweeper.tsx'
import Snake from './Snake.tsx'
import Guestbook from './Guestbook.tsx'
import Games from './Games.tsx'
import InternetExplorer from './InternetExplorer.tsx'
import {
  BookIcon,
  BriefcaseIcon,
  FolderIcon,
  GamesIcon,
  IEIcon,
  MailIcon,
  MineIcon,
  PersonIcon,
  RecycleBinIcon,
  SnakeIcon,
  TaskManagerIcon,
  TerminalIcon,
  type IconProps,
} from '../components/icons.tsx'
import { t } from '../i18n.ts'

export type AppId =
  | 'about'
  | 'projects'
  | 'experience'
  | 'contact'
  | 'ie'
  | 'terminal'
  | 'taskmgr'
  | 'games'
  | 'minesweeper'
  | 'snake'
  | 'guestbook'
  | 'recycle'

// Lets an app control windows: the Command Prompt opens and exits, the Task Manager lists and ends them
export type OpenApp = { id: AppId; title: string; minimized: boolean }
export type AppContext = {
  launch: (id: AppId) => void
  close: () => void
  windows: OpenApp[]
  closeApp: (id: AppId) => void
  // True while this app's window is the active one
  focused: boolean
}

export type AppDef = {
  id: AppId
  title: string
  Icon: ComponentType<IconProps>
  width: number
  height: number
  render: (ctx: AppContext) => ReactNode
  // Lives in the Games folder instead of on the desktop and in the Start menu
  inGames?: boolean
}

export const apps: AppDef[] = [
  { id: 'about', title: t('About Me', 'Tentang Saya'), Icon: PersonIcon, width: 640, height: 600, render: (ctx) => <About ctx={ctx} /> },
  { id: 'projects', title: t('Projects', 'Proyek'), Icon: FolderIcon, width: 900, height: 620, render: (ctx) => <Projects ctx={ctx} /> },
  { id: 'experience', title: t('Experience', 'Pengalaman'), Icon: BriefcaseIcon, width: 680, height: 600, render: (ctx) => <Experience ctx={ctx} /> },
  { id: 'contact', title: t('Contact', 'Kontak'), Icon: MailIcon, width: 640, height: 620, render: (ctx) => <Contact ctx={ctx} /> },
  { id: 'ie', title: 'Internet Explorer', Icon: IEIcon, width: 900, height: 640, render: (ctx) => <InternetExplorer ctx={ctx} /> },
  { id: 'guestbook', title: t('Guestbook', 'Buku Tamu'), Icon: BookIcon, width: 620, height: 640, render: () => <Guestbook /> },
  { id: 'terminal', title: 'MS-DOS Prompt', Icon: TerminalIcon, width: 760, height: 480, render: (ctx) => <Terminal ctx={ctx} /> },
  { id: 'taskmgr', title: t('Task Manager', 'Pengelola Tugas'), Icon: TaskManagerIcon, width: 760, height: 560, render: (ctx) => <TaskManager ctx={ctx} /> },
  { id: 'games', title: t('Games', 'Permainan'), Icon: GamesIcon, width: 420, height: 300, render: (ctx) => <Games ctx={ctx} /> },
  { id: 'minesweeper', title: 'Minesweeper', Icon: MineIcon, width: 430, height: 560, render: () => <Minesweeper />, inGames: true },
  { id: 'snake', title: 'Snake', Icon: SnakeIcon, width: 430, height: 520, render: () => <Snake />, inGames: true },
  { id: 'recycle', title: t('Recycle Bin', 'Tempat Sampah'), Icon: RecycleBinIcon, width: 400, height: 220, render: () => <RecycleBin /> },
]

// On the desktop: everything except the games, which live in the Games folder
export const desktopApps = apps.filter((a) => !a.inGames)

export const appById = (id: AppId) => apps.find((a) => a.id === id)!
