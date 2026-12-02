export interface Coordinates {
  lat: number
  lon: number
}

export interface Place extends Coordinates {
  name: string
  country: string
  query: string
}

export type LocationInput = { city: string } | Coordinates
export type TemperatureUnit = 'C' | 'F'

export type WeatherKind = 'sun' | 'moon' | 'partly' | 'partly-night' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm' | 'unknown'

export interface Condition {
  kind: WeatherKind
  label: string
}

export interface WeatherReading {
  condition: Condition
  temperature: number
  feelsLike: number
  windSpeed: number
  windDirection: number
}

export interface CurrentWeather extends WeatherReading {
  place: Place
  date: string
  time: string
  sunrise: string | null
  sunset: string | null
}

export interface ForecastSlot extends WeatherReading {
  date: string
  time: string
}

export interface ForecastDay {
  date: string
  condition: Condition
  temperature: number
  hours: ForecastSlot[]
}
