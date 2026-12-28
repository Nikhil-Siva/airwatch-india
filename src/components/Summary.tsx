import { aqiLevel } from '../lib/aqi.ts'
import { CITIES } from '../lib/cities.ts'
import { latestValue, type Readings } from '../lib/readings.ts'
import { Level } from './Level.tsx'

export function Summary({ readings }: { readings: Readings }) {
  const ranked = CITIES.flatMap((city) => {
    const aqi = latestValue(readings.cities[city.id]?.aqi ?? [])
    return aqi === null ? [] : [{ city, aqi }]
  }).sort((a, b) => b.aqi - a.aqi)
  if (ranked.length === 0) return null

  const worst = ranked[0]
  const best = ranked[ranked.length - 1]
  const over = ranked.filter((r) => r.aqi > 100).length

  return (
    <section className="summary" aria-label="Right now">
      <p className="hero">{Math.round(worst.aqi)}</p>
      <div>
        <h2>{worst.city.name} has the highest AQI right now</h2>
        <Level aqi={worst.aqi} />
        <p>{aqiLevel(worst.aqi).advice}</p>
        <p className="quiet">
          {best.city.name} is lowest at {Math.round(best.aqi)}. {over} of {ranked.length} cities {over === 1 ? 'is' : 'are'} above 100.
        </p>
      </div>
    </section>
  )
}
