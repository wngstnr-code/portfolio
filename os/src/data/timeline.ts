// The hackathon timeline and prize totals, shared by the Experience window and the MS-DOS Prompt
import { achievements, projects, type Achievement, type Project } from './profile.ts'

export const when = (date: string) => Date.parse(`1 ${date}`)

// One stop per event a project was entered in, oldest first.
// A project can be entered in several events, written as "Event A · Event B".
export type Stop = { date: string; event: string; project: Project; award?: Achievement }
export const stops: Stop[] = projects
  .filter((p) => p.event)
  .flatMap((p) =>
    p.event!.split(' · ').map((event) => {
      const award = achievements.find(
        (a) => a.project === p.name && (a.event.startsWith(event) || event.startsWith(a.event)),
      )
      return { date: award?.date ?? p.date, event, project: p, award }
    }),
  )
  // profile.ts lists newer projects first, so within the same month the later entry is the older one
  .sort((a, b) => when(a.date) - when(b.date) || projects.indexOf(b.project) - projects.indexOf(a.project))

export const totalPrize = achievements.reduce((sum, a) => sum + (a.prizeUsd ?? 0), 0)
export const wins = achievements.filter((a) => a.prizeUsd).length
