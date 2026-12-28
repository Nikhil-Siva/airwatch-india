import { afterEach, expect, it, vi } from 'vitest'
import { buildUrl, fetchReadings, parseResponse } from '../scripts/openMeteo.ts'
import { CITIES } from '../src/lib/cities.ts'

const two = CITIES.slice(0, 2)
const location = (aqi: unknown[]) => ({
  hourly: { time: [0, 3600, 7200], us_aqi: aqi, pm2_5: [1.26, 2, 3], pm10: [1, 2, 3], nitrogen_dioxide: [1, 2, 3], ozone: [1, 2, 3] },
})

afterEach(() => vi.unstubAllGlobals())

it('asks for every city in one request', () => {
  const url = new URL(buildUrl(two, 2))
  expect(url.searchParams.get('latitude')).toBe('28.61,19.08')
  expect(url.searchParams.get('hourly')).toContain('us_aqi')
})

it('drops forecast hours and turns bad values into gaps', () => {
  const parsed = parseResponse([location([100, 'x', 300]), location([-1, 90, 80])], two, 3600)
  expect(parsed.time).toEqual([0, 3600])
  expect(parsed.cities.delhi.aqi).toEqual([100, null])
  expect(parsed.cities.mumbai.aqi).toEqual([null, 90])
  expect(parsed.cities.delhi.pm25).toEqual([1.3, 2])
})

it('rejects responses it cannot trust', () => {
  expect(() => parseResponse([location([1, 2, 3])], two, 3600)).toThrow('Expected 2')
  expect(() => parseResponse([location([null, null]), location([null, null])], two, 3600)).toThrow('no AQI')
})

it('fails on an API error', async () => {
  vi.stubGlobal('fetch', async () => new Response('busy', { status: 429 }))
  await expect(fetchReadings(two, 2, 1)).rejects.toThrow('429')
})
