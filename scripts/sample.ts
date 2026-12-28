/** Writes made-up readings for offline development. The site labels them as sample data. */
import { CITIES } from '../src/lib/cities.ts'
import { emptySeries, HOUR, type Readings } from '../src/lib/readings.ts'
import { saveReadings } from './store.ts'

const BASE_PM25: Record<string, number> = {
  delhi: 118, lucknow: 92, kolkata: 71, jaipur: 58, ahmedabad: 52,
  mumbai: 44, hyderabad: 33, chennai: 26, bengaluru: 19, coimbatore: 11,
}
const BREAKPOINTS = [[0, 9, 0, 50], [9, 35.4, 50, 100], [35.4, 55.4, 100, 150], [55.4, 125.4, 150, 200], [125.4, 225.4, 200, 300], [225.4, 500, 300, 500]]

function pm25ToAqi(pm: number): number {
  const [lo, hi, aqiLo, aqiHi] = BREAKPOINTS.find(([, max]) => pm <= max) ?? BREAKPOINTS[5]
  return Math.round(aqiLo + ((pm - lo) / (hi - lo)) * (aqiHi - aqiLo))
}

const hours = 30 * 24
const end = Math.floor(Date.now() / 1000 / HOUR) * HOUR
const readings: Readings = { sample: true, time: Array.from({ length: hours }, (_, i) => end - (hours - 1 - i) * HOUR), cities: {} }

CITIES.forEach((city, c) => {
  const series = emptySeries()
  for (const t of readings.time) {
    const h = t / HOUR
    const daily = 1 + 0.22 * Math.cos(((h - 1.5) / 24) * 2 * Math.PI)
    const weather = 1 + 0.2 * Math.sin(h / 41 + c) + 0.12 * Math.sin(h / 17 + c * 2)
    const pm = BASE_PM25[city.id] * daily * weather
    series.aqi.push(pm25ToAqi(pm))
    series.pm25.push(Math.round(pm * 10) / 10)
    series.pm10.push(Math.round(pm * 17) / 10)
    series.no2.push(Math.round((8 + pm * 0.3) * 10) / 10)
    series.o3.push(Math.round((70 - 35 * (daily - 1) * 4) * 10) / 10)
  }
  readings.cities[city.id] = series
})

await saveReadings(readings)
console.log('Wrote sample data. Do not commit it.')
