import { CITIES } from '../src/lib/cities.ts'
import { mergeReadings } from '../src/lib/readings.ts'
import { fetchReadings } from './openMeteo.ts'
import { loadReadings, saveReadings } from './store.ts'

const saved = await loadReadings()
// Sample data must never mix with real readings.
const existing = saved && !saved.sample ? saved : null

// The first run backfills a week. Later runs re-read two days to fill any gaps.
const incoming = await fetchReadings(CITIES, existing ? 2 : 7)
const merged = existing ? mergeReadings(existing, incoming) : incoming
await saveReadings(merged)

const newest = new Date(merged.time[merged.time.length - 1] * 1000).toISOString()
console.log(`Saved ${merged.time.length} hours for ${CITIES.length} cities, up to ${newest}`)
