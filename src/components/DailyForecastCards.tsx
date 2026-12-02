import type { ForecastDay, TemperatureUnit } from '../types/weather'
import { formatDate, formatWeekday, temperature } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import styles from '../styles.module.css'

interface DailyProps {
  days: ForecastDay[]
  selectedDate: string
  onSelect: (date: string) => void
  unit: TemperatureUnit
}

export function DailyForecastCards({ days, selectedDate, onSelect, unit }: DailyProps) {
  return (
    <div className={styles.dailyGrid} role="group" aria-label="Вибір дня прогнозу">
      {days.map((day) => (
        <button key={day.date} type="button" className={styles.dailyCard}
          aria-pressed={day.date === selectedDate} onClick={() => onSelect(day.date)} aria-controls="day-details">
          <span className={styles.dailyName}>{formatWeekday(day.date)}</span>
          <time dateTime={day.date}>{formatDate(day.date)}</time>
          <WeatherIcon kind={day.condition.kind} size={45} />
          <strong>{temperature(day.temperature, unit)}{unit}</strong>
          <span className={styles.dailyCondition}>{day.condition.label}</span>
        </button>
      ))}
    </div>
  )
}
