import { useEffect, useMemo, useState } from 'react'
import { CityRanking } from './components/CityRanking.tsx'
import { LatestTable } from './components/LatestTable.tsx'
import { Summary } from './components/Summary.tsx'
import { ThemeToggle } from './components/ThemeToggle.tsx'
import { TrendChart } from './components/TrendChart.tsx'
import { CITIES } from './lib/cities.ts'
import { formatDayTime } from './lib/format.ts'
import { METRIC_KEYS, METRICS, type Metric, type Readings } from './lib/readings.ts'
import { loadCities, saveCities } from './lib/savedCities.ts'
const RANGES = [
  { hours: 24, label: '24 hours' },
  { hours: 168, label: '7 days' },
  { hours: 720, label: '30 days' },
]

type Load = { state: 'loading' } | { state: 'empty' } | { state: 'failed' } | { state: 'ready'; readings: Readings }

export function App() {
  const [load, setLoad] = useState<Load>({ state: 'loading' })

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/readings.json`)
      .then(async (res) => {
        // Vite's dev server answers a missing file with index.html.
        if (res.status === 404 || res.headers.get('content-type')?.includes('html')) return setLoad({ state: 'empty' })
        if (!res.ok) throw new Error(String(res.status))
        setLoad({ state: 'ready', readings: await res.json() })
      })
      .catch(() => setLoad({ state: 'failed' }))
  }, [])

  return (
    <div className="page">
      <header className="top">
        <h1>AirWatch India by Nikhil</h1>
        <ThemeToggle />
      </header>
      <main>
        {load.state === 'loading' && <p className="message">Loading readings…</p>}
        {load.state === 'empty' && <p className="message">No readings yet. They appear after the first data collection runs.</p>}
        {load.state === 'failed' && <p className="message" role="alert">Readings couldn’t be loaded. Refresh the page to try again.</p>}
        {load.state === 'ready' && <Dashboard readings={load.readings} />}
      </main>
      <footer>
        <p>
          Data from <a href="https://open-meteo.com/">Open-Meteo</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>), based on the CAMS ensemble by the Copernicus Atmosphere Monitoring Service.
        </p>
        <p>These are model estimates on the US AQI scale, not station measurements. India’s National AQI uses different breakpoints, so its numbers will differ.</p>
      </footer>
    </div>
  )
}

function Dashboard({ readings }: { readings: Readings }) {
  const [metric, setMetric] = useState<Metric>('aqi')
  const [hours, setHours] = useState(168)
  // Three fixed slots, so a city keeps its colour while others come and go.
  const [slots, setSlots] = useState(loadCities)

  useEffect(() => saveCities(slots), [slots])

  const visible = useMemo(() => {
    const cut = (values: (number | null)[]) => values.slice(-hours)
    return {
      time: readings.time.slice(-hours),
      lines: slots.flatMap((id, slot) => {
        const city = CITIES.find((c) => c.id === id)
        const series = id && readings.cities[id]
        return city && series ? [{ slot, name: city.name, values: cut(series[metric]) }] : []
      }),
    }
  }, [readings, hours, slots, metric])

  function toggle(id: string) {
    setSlots((current) => {
      if (current.includes(id)) return current.map((s) => (s === id ? null : s))
      const free = current.indexOf(null)
      return free < 0 ? current : current.map((s, i) => (i === free ? id : s))
    })
  }

  const { label, unit } = METRICS[metric]
  const title = unit ? `${label} (${unit})` : label

  return (
    <>
      {readings.sample && <p className="sample" role="note"><strong>Sample data.</strong> These numbers are made up for preview and are not real readings.</p>}
      <Summary readings={readings} />
      <div className="filters">
        <Choice legend="Period" options={RANGES.map((r) => [r.hours, r.label])} value={hours} onChange={setHours} />
        <Choice legend="Measure" options={METRIC_KEYS.map((m) => [m, METRICS[m].label])} value={metric} onChange={setMetric} />
      </div>
      <div className="columns">
        <CityRanking readings={readings} metric={metric} title={title} slots={slots} onToggle={toggle} />
        <TrendChart {...visible} title={title} />
      </div>
      <LatestTable readings={readings} />
      <p className="updated">Latest reading: {formatDayTime(readings.time[readings.time.length - 1])} IST</p>
    </>
  )
}

interface ChoiceProps<T> {
  legend: string
  options: [T, string][]
  value: T
  onChange: (value: T) => void
}

function Choice<T extends string | number>({ legend, options, value, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {options.map(([option, label]) => (
        <label key={option}>
          <input type="radio" name={legend} checked={option === value} onChange={() => onChange(option)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}
