// Lets another window open a project page in the Projects window, whether it is open yet or not
const EVENT = 'open-project'
let pending: string | null = null

export function requestProject(name: string) {
  pending = name
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: name }))
}

// The Projects window reads this when it opens, then clears it once mounted
export const peekPendingProject = () => pending
export const clearPendingProject = () => {
  pending = null
}

export function onProjectRequest(fn: (name: string) => void) {
  const handler = (e: Event) => {
    pending = null
    fn((e as CustomEvent<string>).detail)
  }
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}
