import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { forecastOptions } from '../api/weatherQueries'
import { DailyForecastCards } from '../components/DailyForecastCards'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { LocationHeading } from '../components/LocationHeading'
import { ForecastError, WeatherLoading, WeatherProblem } from '../components/WeatherStates'
import { useWeatherContext } from '../hooks/useWeatherContext'
import type { CurrentWeather, ForecastDay, TemperatureUnit } from '../types/weather'
import { formatFullDate } from '../utils/weatherFormatters'
import styles from '../styles.module.css'

function SelectableForecast({ days, unit }: { days: ForecastDay[]; unit: TemperatureUnit }) {
  const [selectedDate, setSelectedDate] = useState(days[0].date)
  const selected = days.find((day) => day.date === selectedDate) ?? days[0]
  return (
    <>
      <DailyForecastCards days={days} unit={unit} selectedDate={selected.date} onSelect={setSelectedDate} />
      <div id="day-details">
        <HourlyForecastList hours={selected.hours} unit={unit} label={formatFullDate(selected.date)} />
      </div>
    </>
  )
}

function ForecastDetails({ current, unit }: { current: CurrentWeather; unit: TemperatureUnit }) {
  const forecast = useQuery(forecastOptions(current.place))
  if (forecast.isPending) return <WeatherLoading />
  if (forecast.isError) return <WeatherProblem error={forecast.error} retry={() => { void forecast.refetch() }} />
  if (!forecast.data.length) return <p className={styles.panel}>Прогноз для цього міста поки недоступний.</p>

  const days = forecast.data.filter((day) => day.date >= current.date)
  if (days[0]?.date !== current.date) {
    days.unshift({ date: current.date, temperature: current.temperature, condition: current.condition, hours: [] })
  }

  return <SelectableForecast days={days.slice(0, 5)} unit={unit} />
}

export function ForecastPage() {
  const { current, city, unit, setCity } = useWeatherContext()
  if (current.isPending) return <WeatherLoading label={city ? undefined : 'Визначаємо місто й завантажуємо прогноз…'} />
  if (current.isError) return <ForecastError city={city} error={current.error} setCity={setCity}
    retry={() => { void current.refetch() }} />

  const { place } = current.data
  return (
    <div className={styles.page}>
      <LocationHeading place={place} forecast />
      <ForecastDetails key={place.lat + ',' + place.lon} current={current.data} unit={unit} />
    </div>
  )
}
