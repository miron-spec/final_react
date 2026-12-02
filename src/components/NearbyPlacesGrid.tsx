import { useQueries, useQuery } from '@tanstack/react-query'
import { MapPin } from 'lucide-react'
import { nearbyOptions, placeOptions } from '../api/weatherQueries'
import type { CurrentWeather, Place, TemperatureUnit } from '../types/weather'
import { temperature } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'
import { WeatherLoading, WeatherProblem } from './WeatherStates'
import styles from '../styles.module.css'

export function NearbyPlacesGrid({ place, unit, onSelect }: {
  place: Place
  unit: TemperatureUnit
  onSelect: (weather: CurrentWeather) => void
}) {
  const places = useQuery(nearbyOptions(place))
  const weather = useQueries({ queries: (places.data ?? []).map(placeOptions) })

  return (
    <section className={styles.panel} aria-labelledby="nearby-heading">
      <div className={styles.sectionHeading}>
        <h2 id="nearby-heading"><MapPin size={19} aria-hidden="true" />Міста поблизу</h2>
      </div>
      {places.isPending && <WeatherLoading label="Шукаємо міста поблизу…" />}
      {places.isError && <WeatherProblem error={places.error} retry={() => { void places.refetch() }} />}
      {places.data?.length === 0 && <p className={styles.empty}>Немає доступних міст поблизу.</p>}
      {places.data && places.data.length > 0 && (
        <div className={styles.nearbyGrid}>
          {places.data.map((city, index) => {
            const result = weather[index]
            if (result.isError) {
              return <button key={city.query} className={styles.nearbyCard} type="button" onClick={() => { void result.refetch() }}>
                <span>{city.name}</span><small>Оновити дані</small>
              </button>
            }
            const data = result.data
            return (
              <button key={city.query} className={styles.nearbyCard} type="button" disabled={!data}
                onClick={() => { if (data) onSelect(data) }}>
                <span>{city.name}</span>
                {data ? <><WeatherIcon kind={data.condition.kind} size={26} /><strong>{temperature(data.temperature, unit)}{unit}</strong></>
                  : <small>Завантаження…</small>}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
