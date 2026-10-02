import type { ComponentType, ReactNode } from 'react'
import About from './About.tsx'
import Projects from './Projects.tsx'
import Experience from './Experience.tsx'
import Contact from './Contact.tsx'
import Trash from './Trash.tsx'
import { BriefcaseIcon, FolderIcon, MailIcon, PersonIcon, TrashIcon, type IconProps } from '../components/icons.tsx'

export type AppId = 'about' | 'projects' | 'experience' | 'contact' | 'trash'

export type AppDef = {
  id: AppId
  title: string
  Icon: ComponentType<IconProps>
  width: number
  height: number
  render: () => ReactNode
}

export const apps: AppDef[] = [
  { id: 'about', title: 'About Me', Icon: PersonIcon, width: 640, height: 600, render: () => <About /> },
  { id: 'projects', title: 'Projects', Icon: FolderIcon, width: 720, height: 560, render: () => <Projects /> },
  { id: 'experience', title: 'Experience', Icon: BriefcaseIcon, width: 620, height: 500, render: () => <Experience /> },
  { id: 'contact', title: 'Contact', Icon: MailIcon, width: 520, height: 460, render: () => <Contact /> },
  { id: 'trash', title: 'Trash', Icon: TrashIcon, width: 380, height: 220, render: () => <Trash /> },
]

export const desktopApps = apps.filter((a) => a.id !== 'trash')

export const appById = (id: AppId) => apps.find((a) => a.id === id)!
