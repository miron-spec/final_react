import { Clock3, Sunrise, Sunset } from 'lucide-react'
import type { CurrentWeather, TemperatureUnit } from '../types/weather'
import { formatDayDuration, formatFullDate, temperature } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import styles from '../styles.module.css'

export function CurrentWeatherCard({ current, unit }: { current: CurrentWeather; unit: TemperatureUnit }) {
  return (
    <section className={styles.current} aria-labelledby="current-heading">
      <div className={styles.currentHeading}>
        <h2 id="current-heading">Поточна погода</h2>
        <time dateTime={current.date}>{formatFullDate(current.date)}</time>
      </div>
      <div className={styles.currentGrid}>
        <div className={styles.currentReading}>
          <div className={styles.heroIcon}><WeatherIcon kind={current.condition.kind} size={74} /></div>
          <div>
            <p className={styles.heroTemp}>{temperature(current.temperature, unit)}<span>{unit}</span></p>
            <p className={styles.heroCondition}>{current.condition.label}</p>
            <p className={styles.feelsLike}>Відчувається як {temperature(current.feelsLike, unit)}</p>
          </div>
        </div>
        <dl className={styles.sunTimes}>
          <div><dt><Sunrise size={19} aria-hidden="true" />Схід сонця</dt><dd>{current.sunrise ?? '—'}</dd></div>
          <div><dt><Sunset size={19} aria-hidden="true" />Захід сонця</dt><dd>{current.sunset ?? '—'}</dd></div>
          <div><dt><Clock3 size={18} aria-hidden="true" />Тривалість дня</dt><dd>{formatDayDuration(current.sunrise, current.sunset)}</dd></div>
        </dl>
      </div>
    </section>
  )
}
