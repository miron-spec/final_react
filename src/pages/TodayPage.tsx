import { useQuery } from '@tanstack/react-query'
import { currentOptions, forecastOptions, queryClient } from '../api/weatherQueries'
import { CurrentWeatherCard } from '../components/CurrentWeatherCard'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { LocationHeading } from '../components/LocationHeading'
import { NearbyPlacesGrid } from '../components/NearbyPlacesGrid'
import { ForecastError, WeatherLoading, WeatherProblem } from '../components/WeatherStates'
import { useWeatherContext } from '../hooks/useWeatherContext'
import type { CurrentWeather, TemperatureUnit } from '../types/weather'
import styles from '../styles.module.css'

function TodayHourly({ current, unit }: { current: CurrentWeather; unit: TemperatureUnit }) {
  const forecast = useQuery(forecastOptions(current.place))
  if (forecast.isPending) return <WeatherLoading label="Завантажуємо погодинний прогноз…" />
  if (forecast.isError) return <WeatherProblem error={forecast.error} retry={() => { void forecast.refetch() }} />

  const hours = forecast.data.find((day) => day.date === current.date)?.hours
    .filter((hour) => hour.time >= current.time) ?? []
  return <HourlyForecastList hours={hours} unit={unit} label="До кінця дня"
    empty="На сьогодні більше немає тригодинних інтервалів. Перегляньте прогноз на 5 днів." />
}

export function TodayPage() {
  const { current, city, unit, setCity } = useWeatherContext()
  if (current.isPending) return <WeatherLoading label={city ? undefined : 'Визначаємо місто й завантажуємо прогноз…'} />
  if (current.isError) return <ForecastError city={city} error={current.error} setCity={setCity}
    retry={() => { void current.refetch() }} />

  return (
    <div className={styles.page}>
      <LocationHeading place={current.data.place} />
      <CurrentWeatherCard current={current.data} unit={unit} />
      <TodayHourly current={current.data} unit={unit} />
      <NearbyPlacesGrid place={current.data.place} unit={unit} onSelect={(weather) => {
        const city = weather.place.query
        queryClient.setQueryData(currentOptions({ city }).queryKey, weather)
        setCity(city)
      }} />
    </div>
  )
}
