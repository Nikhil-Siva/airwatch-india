import { describe, expect, it } from 'vitest'
import { dayChange, emptySeries, HOUR, latestValue, mergeReadings, type Readings } from '../src/lib/readings.ts'

function readings(time: number[], aqi: (number | null)[], id = 'delhi'): Readings {
  const blank = time.map(() => null)
  return { time, cities: { [id]: { ...emptySeries(), aqi, pm25: blank, pm10: blank, no2: blank, o3: blank } } }
}

describe('mergeReadings', () => {
  it('prefers new values and keeps old ones where the new value is missing', () => {
    const merged = mergeReadings(readings([0, HOUR], [10, 20]), readings([HOUR, 2 * HOUR], [null, 30]))
    expect(merged.time).toEqual([0, HOUR, 2 * HOUR])
    expect(merged.cities.delhi.aqi).toEqual([10, 20, 30])
    expect(mergeReadings(readings([0], [10]), readings([0], [15])).cities.delhi.aqi).toEqual([15])
  })

  it('drops hours past the retention window', () => {
    const merged = mergeReadings(readings([0, HOUR], [1, 2]), readings([2 * HOUR], [3]), 2)
    expect(merged.cities.delhi.aqi).toEqual([2, 3])
  })

  it('fills gaps when a city is added later', () => {
    const merged = mergeReadings(readings([0], [1]), readings([HOUR], [2], 'pune'))
    expect(merged.cities.pune.aqi).toEqual([null, 2])
    expect(merged.cities.delhi.aqi).toEqual([1, null])
  })
})

it('finds the latest value past trailing gaps', () => {
  expect(latestValue([1, 0, null])).toBe(0)
  expect(latestValue([null])).toBeNull()
})

it('compares with the same hour a day earlier', () => {
  expect(dayChange([0, 24 * HOUR], [50, 80])).toBe(30)
  expect(dayChange([0, 23 * HOUR], [50, 80])).toBeNull()
})
