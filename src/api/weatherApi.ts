import axios from 'axios'
import type { Coordinates, CurrentWeather, LocationInput, Place } from '../types/weather'
import { groupForecast, localTimestamp } from '../utils/weatherFormatters'
import { cities, distance } from './cities'
import { openWeatherCondition } from './conditions'
import { geocodeCity, getMeteoAtPlace, getMeteoCurrent, getMeteoForecast } from './meteoApi'
import { httpStatus } from './weatherErrors'

const apiKey = import.meta.env.VITE_OWM_API_KEY?.trim()
export const provider = apiKey ? 'OpenWeatherMap' : 'Open-Meteo'

const owm = axios.create({
  baseURL: import.meta.env.VITE_OWM_BASE_URL || 'https://api.openweathermap.org/data/2.5',
  timeout: 8500,
  params: { appid: apiKey, units: 'metric', lang: 'uk' },
})

interface WeatherDTO {
  id: number
  description: string
  icon: string
}

interface ObservationDTO {
  dt: number
  main: { temp: number; feels_like: number }
  wind: { speed: number; deg?: number }
  weather: WeatherDTO[]
}

interface CurrentDTO extends ObservationDTO {
  name: string
  coord: Coordinates
  timezone: number
  sys: { country?: string; sunrise?: number; sunset?: number }
}

interface ForecastDTO {
  city: { timezone: number }
  list: ObservationDTO[]
}

interface NearbyDTO {
  name: string
  coord: Coordinates
  sys: { country?: string }
}

function namedPlace(name: string, country: string, coord: Coordinates): Place {
  const localized = cities.find((city) => city.country === country && distance(coord, city) < 3)
  const resolvedName = localized?.name ?? name
  return {
    ...coord, name: resolvedName || 'Моє місцезнаходження', country,
    query: resolvedName ? [resolvedName, country].filter(Boolean).join(',') : '',
  }
}

function weatherReading(dto: ObservationDTO) {
  return {
    condition: openWeatherCondition(dto.weather[0]),
    temperature: dto.main.temp,
    feelsLike: dto.main.feels_like,
    windSpeed: dto.wind.speed * 3.6,
    windDirection: dto.wind.deg ?? 0,
  }
}

async function owmCurrent(params: { q: string } | Coordinates, signal?: AbortSignal, place?: Place): Promise<CurrentWeather> {
  const { data } = await owm.get<CurrentDTO>('/weather', { params, signal })
  const { sys, timezone } = data
  return {
    ...weatherReading(data),
    ...localTimestamp(data.dt, timezone),
    place: place ?? namedPlace(data.name, sys.country ?? '', data.coord),
    sunrise: sys.sunrise ? localTimestamp(sys.sunrise, timezone).time : null,
    sunset: sys.sunset ? localTimestamp(sys.sunset, timezone).time : null,
  }
}

export async function getCurrentWeather(location: LocationInput, signal?: AbortSignal) {
  if (!apiKey) return getMeteoCurrent(location, signal)
  if (!('city' in location)) return owmCurrent(location, signal)
  try {
    return await owmCurrent({ q: location.city }, signal)
  } catch (error) {
    if (httpStatus(error) !== 404) throw error
  }
  const place = await geocodeCity(location.city, signal)
  return owmCurrent({ lat: place.lat, lon: place.lon }, signal, place)
}

export function getWeatherAtPlace(place: Place, signal?: AbortSignal) {
  if (!apiKey) return getMeteoAtPlace(place, signal)
  return owmCurrent({ lat: place.lat, lon: place.lon }, signal, place)
}

export async function getForecast(coords: Coordinates, signal?: AbortSignal) {
  if (!apiKey) return getMeteoForecast(coords, signal)
  const { data } = await owm.get<ForecastDTO>('/forecast', {
    signal, params: { lat: coords.lat, lon: coords.lon },
  })
  return groupForecast(data.list.map((item) => ({
    ...localTimestamp(item.dt, data.city.timezone),
    ...weatherReading(item),
  })))
}

async function getCatalogPlaces(place: Place, limit: number, signal?: AbortSignal) {
  if (!limit) return []
  const { data } = await axios.get<string>(import.meta.env.BASE_URL + 'geonames-cities.tsv', {
    signal, responseType: 'text', timeout: 6500,
  })
  return data.split('\n')
    .filter(Boolean)
    .map((row) => {
      const [name, country, lat, lon] = row.split('\t')
      const coord = { lat: Number(lat), lon: Number(lon) }
      return { name, country, coord, km: distance(place, coord) }
    })
    .filter((candidate) => candidate.km > 3)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
    .map(({ name, country, coord }) => namedPlace(name, country, coord))
}

export async function getNearbyPlaces(place: Place, signal?: AbortSignal): Promise<Place[]> {
  if (apiKey) {
    try {
      const { data } = await owm.get<{ list?: NearbyDTO[] }>('/find', {
        signal, params: { lat: place.lat, lon: place.lon, cnt: 8 },
      })
      const listed = (data.list ?? [])
        .filter(({ coord }) => distance(place, coord) > 3)
        .map(({ name, sys, coord }) => namedPlace(name, sys.country ?? '', coord))
      const unique = Array.from(new Map(listed.map((city) => [city.query, city])).values())
        .filter((city) => city.query !== place.query)
        .sort((a, b) => distance(place, a) - distance(place, b))
      if (unique.length >= 4) return unique.slice(0, 4)
    } catch (error) {
      if (signal?.aborted) throw error
    }
  }

  const local = cities
    .map((city) => ({ city, km: distance(place, city) }))
    .filter(({ city, km }) => city.query !== place.query && km > 3 && km <= 60)
    .sort((a, b) => a.km - b.km)
    .slice(0, 4)
    .map(({ city }) => city)

  if (local.length === 4) return local
  const catalog = await getCatalogPlaces(place, 12, signal)
  for (const candidate of catalog) {
    if (local.length === 4) break
    if (!local.some((city) => city.query === candidate.query || distance(city, candidate) < 3)) {
      local.push(candidate)
    }
  }
  return local.sort((a, b) => distance(place, a) - distance(place, b))
}
