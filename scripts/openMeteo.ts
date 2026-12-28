import type { City } from '../src/lib/cities.ts'
import { emptySeries, METRIC_KEYS, METRICS, type Readings } from '../src/lib/readings.ts'

const ENDPOINT = 'https://air-quality-api.open-meteo.com/v1/air-quality'

export function buildUrl(cities: City[], pastDays: number): string {
  const params = new URLSearchParams({
    latitude: cities.map((c) => c.lat).join(','),
    longitude: cities.map((c) => c.lon).join(','),
    hourly: METRIC_KEYS.map((m) => METRICS[m].api).join(','),
    past_days: String(pastDays),
    forecast_days: '1',
    timeformat: 'unixtime',
  })
  return `${ENDPOINT}?${params}`
}

/** Anything that isn't a plausible reading becomes a gap rather than a wrong number. */
function clean(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 5000) return null
  return Math.round(value * 10) / 10
}

/** Turn an API response into readings, dropping forecast hours after `now`. */
export function parseResponse(body: unknown, cities: City[], now: number): Readings {
  if (!Array.isArray(body) || body.length !== cities.length) {
    throw new Error(`Expected ${cities.length} locations in the response`)
  }
  const allTimes: unknown = body[0]?.hourly?.time
  if (!Array.isArray(allTimes)) throw new Error('Response has no hourly times')
  const time = allTimes.filter((t): t is number => typeof t === 'number' && t <= now)
  if (time.length === 0) throw new Error('Response has no past hours')

  const readings: Readings = { time, cities: {} }
  cities.forEach((city, i) => {
    const hourly = body[i]?.hourly
    if (hourly?.time?.[0] !== time[0]) throw new Error(`Times for ${city.name} do not line up`)
    const series = emptySeries()
    for (const metric of METRIC_KEYS) {
      const values: unknown[] = hourly[METRICS[metric].api] ?? []
      series[metric] = time.map((_, k) => clean(values[k]))
    }
    readings.cities[city.id] = series
  })

  if (Object.values(readings.cities).every((s) => s.aqi.every((v) => v === null))) {
    throw new Error('Response has no AQI values')
  }
  return readings
}

export async function fetchReadings(cities: City[], pastDays: number, attempts = 3): Promise<Readings> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(buildUrl(cities, pastDays), { signal: AbortSignal.timeout(20_000) })
      if (!res.ok) throw new Error(`Open-Meteo answered ${res.status}: ${(await res.text()).slice(0, 200)}`)
      return parseResponse(await res.json(), cities, Date.now() / 1000)
    } catch (error) {
      if (attempt >= attempts) throw error
      console.warn(`Attempt ${attempt} failed, retrying:`, error)
      await new Promise((resolve) => setTimeout(resolve, attempt * 5000))
    }
  }
}
