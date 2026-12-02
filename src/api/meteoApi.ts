import axios from 'axios'
import type { Coordinates, CurrentWeather, ForecastDay, LocationInput, Place } from '../types/weather'
import { groupForecast } from '../utils/weatherFormatters'
import { cities, distance } from './cities'
import { meteoCondition } from './conditions'
import { CityNotFoundError } from './weatherErrors'

const geocoding = axios.create({ baseURL: 'https://geocoding-api.open-meteo.com/v1', timeout: 6000 })
const meteo = axios.create({ baseURL: 'https://api.open-meteo.com/v1', timeout: 10000 })
const reverse = axios.create({ baseURL: 'https://api.bigdatacloud.net/data', timeout: 4500 })

interface GeoResult {
  name: string
  country_code: string
  latitude: number
  longitude: number
}

interface ReverseResult {
  city: string
  locality: string
  countryCode: string
}

interface CurrentMeteo {
  time: string
  temperature_2m: number
  apparent_temperature: number
  is_day: number
  weather_code: number
  wind_speed_10m: number
  wind_direction_10m: number
}

interface HourlyMeteo {
  time: string[]
  temperature_2m: number[]
  apparent_temperature: number[]
  is_day: number[]
  weather_code: number[]
  wind_speed_10m: number[]
  wind_direction_10m: number[]
}

interface DailyMeteo {
  sunrise: (string | null)[]
  sunset: (string | null)[]
}

const weatherFields = 'temperature_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m'
const regionNames = new Intl.DisplayNames(['uk'], { type: 'region' })
const englishRegionNames = new Intl.DisplayNames(['en'], { type: 'region' })
const regions = Array.from({ length: 26 ** 2 }, (_, index) =>
  String.fromCharCode(65 + Math.floor(index / 26), 65 + index % 26))

function countryCode(hint: string) {
  const upper = hint.toUpperCase()
  if (upper === 'UK') return 'GB'
  if (/^[A-Z]{2}$/.test(upper)) return upper
  const name = hint.toLowerCase()
  return regions.find((region) =>
    regionNames.of(region)?.toLowerCase() === name || englishRegionNames.of(region)?.toLowerCase() === name)
}

export async function geocodeCity(query: string, signal?: AbortSignal): Promise<Place> {
  const [name, countryHint = ''] = query.split(',').map((part) => part.trim())
  const country = countryHint ? countryCode(countryHint) : undefined
  if (countryHint && !country) throw new CityNotFoundError()

  const known = cities.find((city) => city.name.toLowerCase() === name.toLowerCase() && (!country || country === city.country))
  if (known) return known

  const { data } = await geocoding.get<{ results?: GeoResult[] }>('/search', {
    signal, params: { name, countryCode: country, language: 'uk', count: 20 },
  })
  const found = data.results?.[0]
  if (!found) throw new CityNotFoundError()
  return {
    name: found.name, country: found.country_code, lat: found.latitude, lon: found.longitude,
    query: found.name + ',' + found.country_code,
  }
}

async function locateByCoordinates(coords: Coordinates, signal?: AbortSignal): Promise<Place> {
  try {
    const { data } = await reverse.get<ReverseResult>('/reverse-geocode-client', {
      signal, params: { latitude: coords.lat, longitude: coords.lon, localityLanguage: 'uk' },
    })
    const name = data.city || data.locality
    if (name) return { ...coords, name, country: data.countryCode, query: name + ',' + data.countryCode }
  } catch (error) {
    if (signal?.aborted) throw error
  }
  const known = cities.find((city) => distance(coords, city) <= 10)
  if (known) return { ...known, ...coords }
  return { ...coords, name: 'Моє місцезнаходження', country: '', query: '' }
}

const atPlace = (coords: Coordinates) => ({ latitude: coords.lat, longitude: coords.lon, timezone: 'auto' })

export async function getMeteoAtPlace(place: Place, signal?: AbortSignal): Promise<CurrentWeather> {
  const { data } = await meteo.get<{ current: CurrentMeteo; daily: DailyMeteo }>('/forecast', {
    signal,
    params: { ...atPlace(place), current: weatherFields, daily: 'sunrise,sunset', forecast_days: 1 },
  })
  const { current, daily } = data
  return {
    place,
    date: current.time.slice(0, 10),
    time: current.time.slice(11, 16),
    condition: meteoCondition(current.weather_code, current.is_day),
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    windSpeed: current.wind_speed_10m,
    windDirection: current.wind_direction_10m,
    sunrise: daily.sunrise[0]?.slice(11, 16) ?? null,
    sunset: daily.sunset[0]?.slice(11, 16) ?? null,
  }
}

export async function getMeteoCurrent(location: LocationInput, signal?: AbortSignal) {
  const place = 'city' in location
    ? await geocodeCity(location.city, signal)
    : await locateByCoordinates(location, signal)
  return getMeteoAtPlace(place, signal)
}

export async function getMeteoForecast(coords: Coordinates, signal?: AbortSignal): Promise<ForecastDay[]> {
  const { data: { hourly } } = await meteo.get<{ hourly: HourlyMeteo }>('/forecast', {
    signal, params: { ...atPlace(coords), hourly: weatherFields, forecast_days: 5 },
  })
  return groupForecast(hourly.time.flatMap((stamp, index) => {
    const time = stamp.slice(11, 16)
    if (time.slice(3) !== '00' || Number(time.slice(0, 2)) % 3 !== 0) return []
    return [{
      time,
      date: stamp.slice(0, 10),
      condition: meteoCondition(hourly.weather_code[index], hourly.is_day[index]),
      temperature: hourly.temperature_2m[index],
      feelsLike: hourly.apparent_temperature[index],
      windSpeed: hourly.wind_speed_10m[index],
      windDirection: hourly.wind_direction_10m[index],
    }]
  }))
}
