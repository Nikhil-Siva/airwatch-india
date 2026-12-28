/** Round tick values from 0 up to at least `max`. */
export function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!
  const ticks = [0]
  while (ticks[ticks.length - 1] < max) ticks.push(Number((ticks.length * step).toPrecision(6)))
  return ticks
}

/** SVG path for a line that breaks wherever a value is missing. */
export function linePath(values: (number | null)[], x: (i: number) => number, y: (v: number) => number): string {
  let path = ''
  let drawing = false
  values.forEach((v, i) => {
    if (v === null) {
      drawing = false
      return
    }
    path += `${drawing ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`
    drawing = true
  })
  return path
}

/** Indexes of the first reading of each day in India, thinned to at most `limit`. */
export function dayStarts(time: number[], limit: number): number[] {
  const istDay = (t: number) => Math.floor((t + 5.5 * 3600) / 86400)
  const starts = time.flatMap((t, i) => (i > 0 && istDay(t) !== istDay(time[i - 1]) ? [i] : []))
  const every = Math.ceil(starts.length / limit)
  return starts.filter((_, k) => k % every === 0)
}
