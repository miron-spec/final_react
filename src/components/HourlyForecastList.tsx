import { Clock3 } from 'lucide-react'
import type { ForecastSlot, TemperatureUnit } from '../types/weather'
import { formatWind, temperature } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import styles from '../styles.module.css'

interface HourlyProps {
  hours: ForecastSlot[]
  unit: TemperatureUnit
  label: string
  empty?: string
}

export function HourlyForecastList({ hours, unit, label, empty = 'Для цього дня немає тригодинних даних.' }: HourlyProps) {
  return (
    <section className={styles.panel} aria-labelledby="hourly-heading">
      <div className={styles.sectionHeading}>
        <h2 id="hourly-heading"><Clock3 size={19} aria-hidden="true" />Погодинний прогноз</h2>
        <span>{label}</span>
      </div>
      {hours.length === 0 ? <p className={styles.empty}>{empty}</p> : (
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Інтервали прогнозу">
          <table className={styles.hourlyTable}>
            <thead>
              <tr>
                <th scope="col">Час</th>
                {hours.map((hour) => <th scope="col" key={hour.time}>{hour.time}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Умови</th>
                {hours.map((hour) => (
                  <td key={hour.time}><div className={styles.hourCondition}>
                    <WeatherIcon kind={hour.condition.kind} size={29} /><span>{hour.condition.label}</span>
                  </div></td>
                ))}
              </tr>
              <tr>
                <th scope="row">Температура</th>
                {hours.map((hour) => <td key={hour.time} className={styles.tableTemperature}>{temperature(hour.temperature, unit)}{unit}</td>)}
              </tr>
              <tr>
                <th scope="row">Відчувається</th>
                {hours.map((hour) => <td key={hour.time}>{temperature(hour.feelsLike, unit)}{unit}</td>)}
              </tr>
              <tr>
                <th scope="row">Вітер</th>
                {hours.map((hour) => <td key={hour.time}>{formatWind(hour.windSpeed, hour.windDirection)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
