import { aqiLevel } from '../lib/aqi.ts'

export function Level({ aqi }: { aqi: number }) {
  const { label, tone } = aqiLevel(aqi)
  return (
    <span className="level">
      <i className={`tone tone-${tone}`} aria-hidden="true" />
      {label}
    </span>
  )
}
