import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Readings } from '../src/lib/readings.ts'

export const DATA_FILE = fileURLToPath(new URL('../public/data/readings.json', import.meta.url))

export async function loadReadings(): Promise<Readings | null> {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}

/** One line per city and metric, so git diffs stay readable. */
export function serialize(r: Readings): string {
  const cities = Object.entries(r.cities).map(([id, series]) => {
    const rows = Object.entries(series).map(([metric, values]) => `      ${JSON.stringify(metric)}: ${JSON.stringify(values)}`)
    return `    ${JSON.stringify(id)}: {\n${rows.join(',\n')}\n    }`
  })
  const sample = r.sample ? '  "sample": true,\n' : ''
  return `{\n${sample}  "time": ${JSON.stringify(r.time)},\n  "cities": {\n${cities.join(',\n')}\n  }\n}\n`
}

export async function saveReadings(readings: Readings): Promise<void> {
  await mkdir(dirname(DATA_FILE), { recursive: true })
  await writeFile(DATA_FILE, serialize(readings))
}
