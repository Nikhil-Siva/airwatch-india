import { CITIES } from '../lib/cities.ts'
import { formatValue } from '../lib/format.ts'
import { latestValue, type Metric, type Readings } from '../lib/readings.ts'

interface Props {
  readings: Readings
  metric: Metric
  title: string
  slots: (string | null)[]
  onToggle: (id: string) => void
}

export function CityRanking({ readings, metric, title, slots, onToggle }: Props) {
  const rows = CITIES.map((city) => ({ city, value: latestValue(readings.cities[city.id]?.[metric] ?? []) }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1))
  const max = Math.max(1, ...rows.map((r) => r.value ?? 0))
  const full = !slots.includes(null)

  return (
    <section className="card">
      <h2>Cities now</h2>
      <p className="sub">{title}. {full ? 'Three cities are on the chart. Remove one to add another.' : 'Choose up to three cities for the chart.'}</p>
      <ul className="ranking">
        {rows.map(({ city, value }) => {
          const slot = slots.indexOf(city.id)
          const on = slot >= 0
          return (
            <li key={city.id}>
              <button type="button" aria-pressed={on} disabled={!on && full} onClick={() => onToggle(city.id)} className={on ? `slot-${slot}` : ''}>
                <span className="name">{city.name}</span>
                <span className="track"><span className="bar" style={{ width: `${((value ?? 0) / max) * 100}%` }} /></span>
                <span className="value">{formatValue(value)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
