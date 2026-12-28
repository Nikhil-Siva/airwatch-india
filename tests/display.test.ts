import { expect, it } from 'vitest'
import { aqiLevel } from '../src/lib/aqi.ts'
import { formatChange } from '../src/lib/format.ts'
import { dayStarts, linePath, niceTicks } from '../src/lib/scale.ts'

it.each([[50, 'Good'], [51, 'Moderate'], [150, 'Unhealthy for sensitive groups'], [200, 'Unhealthy'], [201, 'Very unhealthy'], [480, 'Hazardous']])('AQI %i is %s', (aqi, label) => {
  expect(aqiLevel(aqi).label).toBe(label)
})

it('picks round ticks that cover the data', () => {
  expect(niceTicks(187)).toEqual([0, 50, 100, 150, 200])
  expect(niceTicks(0)).toEqual([0, 1])
})

it('breaks the line at a gap', () => {
  expect(linePath([1, null, 3], (i) => i, (v) => v)).toBe('M0.0,1.0M2.0,3.0')
})

it('shows the direction of a change', () => {
  expect([formatChange(12), formatChange(-3.2), formatChange(0.2), formatChange(null)]).toEqual(['+12', '−3', '0', '–'])
})

it('marks each new day in India, evenly thinned', () => {
  const time = Array.from({ length: 24 * 8 }, (_, i) => i * 3600)
  expect(dayStarts(time, 10).slice(0, 2)).toEqual([19, 43])
  expect(dayStarts(time, 4)).toEqual([19, 67, 115, 163])
})
