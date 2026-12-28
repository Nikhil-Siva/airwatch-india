const zone = 'Asia/Kolkata'
const dayTime = new Intl.DateTimeFormat('en-IN', { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const day = new Intl.DateTimeFormat('en-IN', { timeZone: zone, day: 'numeric', month: 'short' })
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: zone, hour: 'numeric', minute: '2-digit' })

export const formatDayTime = (t: number) => dayTime.format(t * 1000)
export const formatDay = (t: number) => day.format(t * 1000)
export const formatClock = (t: number) => clock.format(t * 1000)
export const formatValue = (v: number | null) => (v === null ? 'No data' : String(Math.round(v)))
export const formatChange = (v: number | null) => {
  if (v === null) return '–'
  const n = Math.round(v)
  return n === 0 ? '0' : n > 0 ? `+${n}` : `−${-n}`
}
