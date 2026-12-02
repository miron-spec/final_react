import { useOutletContext } from 'react-router'
import type { UseQueryResult } from '@tanstack/react-query'
import type { CurrentWeather, TemperatureUnit } from '../types/weather'

export interface WeatherContext {
  current: UseQueryResult<CurrentWeather>
  city: string
  unit: TemperatureUnit
  setCity: (city: string) => void
}

export const useWeatherContext = () => useOutletContext<WeatherContext>()
