import { CITIES } from '../lib/cities.ts'
import { formatChange, formatValue } from '../lib/format.ts'
import { dayChange, latestValue, METRIC_KEYS, METRICS, type Readings } from '../lib/readings.ts'
import { Level } from './Level.tsx'

export function LatestTable({ readings }: { readings: Readings }) {
  return (
    <section className="card">
      <h2>All latest readings</h2>
      <p className="sub">Pollutants in µg/m³</p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">City</th>
              <th scope="col">Category</th>
              {METRIC_KEYS.map((m) => <th scope="col" key={m}>{METRICS[m].label}</th>)}
              <th scope="col">AQI vs 24 h ago</th>
            </tr>
          </thead>
          <tbody>
            {CITIES.map((city) => {
              const series = readings.cities[city.id]
              if (!series) return null
              const aqi = latestValue(series.aqi)
              return (
                <tr key={city.id}>
                  <th scope="row">{city.name}<small>{city.state}</small></th>
                  <td className="text">{aqi === null ? 'No data' : <Level aqi={aqi} />}</td>
                  {METRIC_KEYS.map((m) => <td key={m}>{formatValue(latestValue(series[m]))}</td>)}
                  <td>{formatChange(dayChange(readings.time, series.aqi))}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
