import type { ForecastDay, ForecastSlot, TemperatureUnit } from '../types/weather'

const countryNames = new Intl.DisplayNames(['uk'], { type: 'region' })
const dateFormat = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const fullDateFormat = new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const weekdayFormat = new Intl.DateTimeFormat('uk-UA', { weekday: 'long', timeZone: 'UTC' })

export const formatCountry = (code: string) => /^[A-Z]{2}$/.test(code) ? countryNames.of(code) : ''
export const formatDate = (date: string) => dateFormat.format(new Date(date))
export const formatFullDate = (date: string) => fullDateFormat.format(new Date(date))
export const formatWeekday = (date: string) => weekdayFormat.format(new Date(date))
export const temperature = (value: number, unit: TemperatureUnit) =>
  Math.round(unit === 'F' ? value * 9 / 5 + 32 : value) + '°'

export function formatWind(speed: number, direction: number) {
  const compass = ['Пн', 'Пн-Сх', 'Сх', 'Пд-Сх', 'Пд', 'Пд-Зх', 'Зх', 'Пн-Зх']
  const index = ((Math.round(direction / 45) % 8) + 8) % 8
  return Math.round(speed) + ' км/год ' + compass[index]
}

export function formatDayDuration(sunrise: string | null, sunset: string | null) {
  if (!sunrise || !sunset) return '—'
  const toMinutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5))
  const minutes = (toMinutes(sunset) - toMinutes(sunrise) + 1440) % 1440
  return Math.floor(minutes / 60) + ' год ' + String(minutes % 60).padStart(2, '0') + ' хв'
}

export function localTimestamp(seconds: number, offset: number) {
  const local = new Date((seconds + offset) * 1000).toISOString()
  return { date: local.slice(0, 10), time: local.slice(11, 16) }
}

export function groupForecast(hours: ForecastSlot[]): ForecastDay[] {
  const groups = new Map<string, ForecastSlot[]>()
  for (const hour of hours) {
    const day = groups.get(hour.date)
    if (day) day.push(hour)
    else groups.set(hour.date, [hour])
  }

  return Array.from(groups, ([date, slots]) => {
    const midday = slots.find((slot) => slot.time >= '12:00') ?? slots[slots.length - 1]
    return { date, condition: midday.condition, temperature: midday.temperature, hours: slots }
  })
}
