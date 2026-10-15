// The OS language. It is read once when the page loads, so every module can pick its strings
// at import time with t(). Switching language saves the choice and restarts the OS, like Win95.

export type Lang = 'en' | 'id'

export const LANGS: { id: Lang; short: string; label: string }[] = [
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'id', short: 'ID', label: 'Bahasa Indonesia' },
]

const KEY = 'wngstnr.lang'

function load(): Lang {
  try {
    return localStorage.getItem(KEY) === 'id' ? 'id' : 'en'
  } catch {
    return 'en'
  }
}

export const lang: Lang = load()
document.documentElement.lang = lang

export function saveLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l)
  } catch {
    // Private mode or blocked storage: the choice just won't stick
  }
}

// Picks the English or Indonesian version of a string, list or any other value
export const t = <T>(en: T, id: T): T => (lang === 'id' ? id : en)

// Locale for Intl / toLocale* formatting
export const locale = t('en-US', 'id-ID')

// Data keeps English month names (timeline.ts parses them), so translate them only for display:
// "Oct – Nov 2025" becomes "Okt – Nov 2025"
const MONTHS: Record<string, string> = { May: 'Mei', Aug: 'Agu', Oct: 'Okt', Dec: 'Des' }
export const localDate = (s: string) => (lang === 'id' ? s.replace(/\b(May|Aug|Oct|Dec)\b/g, (m) => MONTHS[m]) : s)
