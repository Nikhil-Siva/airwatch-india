import { CITIES } from './cities.ts'

type Slots = (string | null)[]

const KEY = 'cities'
const DEFAULT: Slots = ['delhi', 'mumbai', 'bengaluru']

export function loadCities(): Slots {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!Array.isArray(saved) || saved.length !== 3) return DEFAULT
    return saved.map((id) => (CITIES.some((city) => city.id === id) ? id : null))
  } catch {
    return DEFAULT
  }
}

export function saveCities(slots: Slots) {
  try {
    localStorage.setItem(KEY, JSON.stringify(slots))
  } catch {
    // Storage is blocked. The choice still works until the page closes.
  }
}