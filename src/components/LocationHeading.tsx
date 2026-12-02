import { MapPin } from 'lucide-react'
import type { Place } from '../types/weather'
import { formatCountry } from '../utils/weatherFormatters'
import styles from '../styles.module.css'

export function LocationHeading({ place, forecast }: { place: Place; forecast?: boolean }) {
  const country = formatCountry(place.country)
  return (
    <div className={styles.pageHeading}>
      <p><MapPin size={16} aria-hidden="true" />{forecast ? 'Прогноз на 5 днів' : 'Прогноз на сьогодні'}</p>
      <h1>{place.name}{country && <span>{country}</span>}</h1>
    </div>
  )
}
