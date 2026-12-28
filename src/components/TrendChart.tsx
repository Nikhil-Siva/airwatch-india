import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatClock, formatDay, formatDayTime, formatValue } from '../lib/format.ts'
import { dayStarts, linePath, niceTicks } from '../lib/scale.ts'

interface Line {
  slot: number
  name: string
  values: (number | null)[]
}

interface Props {
  time: number[]
  lines: Line[]
  title: string
}

const HEIGHT = 340
const PAD = { top: 14, right: 14, bottom: 28, left: 40 }

export function TrendChart({ time, lines, title }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  const last = time.length - 1
  const plotWidth = Math.max(1, width - PAD.left - PAD.right)
  const max = Math.max(0, ...lines.flatMap((l) => l.values.map((v) => v ?? 0)))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const x = (i: number) => PAD.left + (last > 0 ? i / last : 0.5) * plotWidth
  const y = (v: number) => HEIGHT - PAD.bottom - (v / top) * (HEIGHT - PAD.top - PAD.bottom)

  const maxLabels = width < 480 ? 4 : 7
  const xLabels = last < 48
    ? Array.from({ length: Math.min(last, maxLabels - 1) }, (_, k) => Math.round(((k + 0.5) / (maxLabels - 1)) * last))
    : dayStarts(time, maxLabels)
  const at = hover === null ? null : Math.min(hover, last)

  function onMove(event: PointerEvent<SVGSVGElement>) {
    const px = event.clientX - event.currentTarget.getBoundingClientRect().left
    setHover(Math.max(0, Math.min(last, Math.round(((px - PAD.left) / plotWidth) * last))))
  }

  function onKey(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    setHover((h) => Math.max(0, Math.min(last, (h ?? last) + step)))
  }

  return (
    <section className="card">
      <h2>Trend</h2>
      <p className="sub">{title}, hourly, times in IST</p>
      <ul className="legend">
        {lines.map((l) => <li key={l.slot} className={`slot-${l.slot}`}><i aria-hidden="true" />{l.name}</li>)}
      </ul>
      <div className="chart" ref={box}>
        {lines.length === 0 && <p className="chart-empty">Choose a city to see its trend.</p>}
        <svg
          width={width} height={HEIGHT} tabIndex={0} role="img"
          aria-label={`${title} over time for ${lines.map((l) => l.name).join(', ') || 'no cities'}. Use the left and right arrow keys to read values.`}
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} onKeyDown={onKey} onBlur={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? 'axis' : 'grid'} x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {xLabels.map((i) => (
            <text key={i} x={x(i)} y={HEIGHT - 8} textAnchor="middle">{last < 48 ? formatClock(time[i]) : formatDay(time[i])}</text>
          ))}
          {at !== null && <line className="axis" x1={x(at)} x2={x(at)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />}
          {lines.map((l) => <path key={l.slot} className={`line slot-${l.slot}`} d={linePath(l.values, x, y)} />)}
          {at !== null && lines.map((l) => {
            const v = l.values[at]
            return v === null ? null : <circle key={l.slot} className={`dot slot-${l.slot}`} cx={x(at)} cy={y(v)} r={5} />
          })}
        </svg>
        {at !== null && lines.length > 0 && (
          <div className="tooltip" role="status" style={x(at) > width / 2 ? { right: width - x(at) + 12 } : { left: x(at) + 12 }}>
            <p>{formatDayTime(time[at])}</p>
            {lines.map((l) => (
              <p key={l.slot} className={`slot-${l.slot}`}><i aria-hidden="true" /><strong>{formatValue(l.values[at])}</strong> {l.name}</p>
            ))}
          </div>
        )}
      </div>
      <details>
        <summary>View chart data as a table</summary>
        <div className="scroll">
          <table>
            <thead><tr><th scope="col">Time (IST)</th>{lines.map((l) => <th scope="col" key={l.slot}>{l.name}</th>)}</tr></thead>
            <tbody>
              {time.map((t, i) => (
                <tr key={t}><th scope="row">{formatDayTime(t)}</th>{lines.map((l) => <td key={l.slot}>{formatValue(l.values[i])}</td>)}</tr>
              )).reverse()}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
