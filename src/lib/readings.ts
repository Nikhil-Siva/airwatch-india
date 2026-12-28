export const METRICS = {
  aqi: { label: 'US AQI', unit: '', api: 'us_aqi' },
  pm25: { label: 'PM2.5', unit: 'µg/m³', api: 'pm2_5' },
  pm10: { label: 'PM10', unit: 'µg/m³', api: 'pm10' },
  no2: { label: 'NO₂', unit: 'µg/m³', api: 'nitrogen_dioxide' },
  o3: { label: 'Ozone', unit: 'µg/m³', api: 'ozone' },
} as const

export type Metric = keyof typeof METRICS
export const METRIC_KEYS = Object.keys(METRICS) as Metric[]

export type Series = Record<Metric, (number | null)[]>

/** Every city's arrays line up with `time` (unix seconds, one entry per hour). */
export interface Readings {
  sample?: boolean
  time: number[]
  cities: Record<string, Series>
}

export const HOUR = 3600
export const RETENTION_HOURS = 30 * 24

export function emptySeries(): Series {
  return { aqi: [], pm25: [], pm10: [], no2: [], o3: [] }
}

/** Combine two sets of readings. Where both have a value, `incoming` wins. */
export function mergeReadings(existing: Readings, incoming: Readings, keep = RETENTION_HOURS): Readings {
  const latest = Math.max(...existing.time, ...incoming.time)
  const time = [...new Set([...existing.time, ...incoming.time])]
    .filter((t) => t > latest - keep * HOUR)
    .sort((a, b) => a - b)

  const oldIndex = new Map(existing.time.map((t, i) => [t, i]))
  const newIndex = new Map(incoming.time.map((t, i) => [t, i]))
  const ids = new Set([...Object.keys(existing.cities), ...Object.keys(incoming.cities)])
  const cities: Record<string, Series> = {}

  for (const id of ids) {
    const series = emptySeries()
    for (const metric of METRIC_KEYS) {
      series[metric] = time.map((t) => {
        const fresh = incoming.cities[id]?.[metric][newIndex.get(t) ?? -1]
        return fresh ?? existing.cities[id]?.[metric][oldIndex.get(t) ?? -1] ?? null
      })
    }
    cities[id] = series
  }
  return { time, cities }
}

/** The most recent value that is not missing. */
export function latestValue(values: (number | null)[]): number | null {
  return values.findLast((v) => v !== null) ?? null
}

/** Change against the same hour a day earlier, or null when either is missing. */
export function dayChange(time: number[], values: (number | null)[]): number | null {
  const last = values.findLastIndex((v) => v !== null)
  if (last < 0) return null
  const before = values[time.indexOf(time[last] - 24 * HOUR)]
  return before == null ? null : values[last]! - before
}
