export interface AqiLevel {
  max: number
  label: string
  advice: string
  tone: 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very' | 'hazardous'
}

/** US EPA categories. India's own National AQI uses different breakpoints. */
export const AQI_LEVELS: AqiLevel[] = [
  { max: 50, label: 'Good', advice: 'Air quality poses little or no risk.', tone: 'good' },
  { max: 100, label: 'Moderate', advice: 'Unusually sensitive people may want to shorten long outdoor exertion.', tone: 'moderate' },
  { max: 150, label: 'Unhealthy for sensitive groups', advice: 'Children, older adults and people with heart or lung conditions should cut back on long outdoor exertion.', tone: 'sensitive' },
  { max: 200, label: 'Unhealthy', advice: 'Everyone should cut back on long outdoor exertion.', tone: 'unhealthy' },
  { max: 300, label: 'Very unhealthy', advice: 'Everyone should avoid long outdoor exertion.', tone: 'very' },
  { max: Infinity, label: 'Hazardous', advice: 'Everyone should avoid outdoor activity.', tone: 'hazardous' },
]

export function aqiLevel(aqi: number): AqiLevel {
  return AQI_LEVELS.find((level) => Math.round(aqi) <= level.max)!
}
