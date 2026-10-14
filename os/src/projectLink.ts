// Lets another window open a page in the Projects window or in Internet Explorer, whether that window
// is open yet or not. The target reads the pending request when it opens, then listens for new ones.
function channel(event: string) {
  let pending: string | null = null
  return {
    request(value: string) {
      pending = value
      window.dispatchEvent(new CustomEvent<string>(event, { detail: value }))
    },
    peek: () => pending,
    clear: () => {
      pending = null
    },
    listen(fn: (value: string) => void) {
      const handler = (e: Event) => {
        pending = null
        fn((e as CustomEvent<string>).detail)
      }
      window.addEventListener(event, handler)
      return () => window.removeEventListener(event, handler)
    },
  }
}

const projectChannel = channel('open-project')
export const requestProject = projectChannel.request
export const peekPendingProject = projectChannel.peek
export const clearPendingProject = projectChannel.clear
export const onProjectRequest = projectChannel.listen

const urlChannel = channel('open-url')
export const requestUrl = urlChannel.request
export const peekPendingUrl = urlChannel.peek
export const clearPendingUrl = urlChannel.clear
export const onUrlRequest = urlChannel.listen
