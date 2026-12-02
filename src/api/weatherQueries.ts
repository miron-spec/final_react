import { QueryClient, queryOptions } from '@tanstack/react-query'
import { getCurrentWeather, getForecast, getNearbyPlaces, getWeatherAtPlace } from './weatherApi'
import { httpStatus, isCityNotFound } from './weatherErrors'
import type { Coordinates, LocationInput, Place } from '../types/weather'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retryOnMount: false,
      retry: (failures, error) => {
        const status = httpStatus(error)
        return !isCityNotFound(error) && (status === undefined || status >= 500) && failures < 1
      },
    },
  },
})

export const currentOptions = (location: LocationInput) => queryOptions({
  queryKey: 'city' in location
    ? ['weather', 'current', 'city', location.city.toLowerCase()]
    : ['weather', 'current', 'coordinates', location.lat, location.lon],
  queryFn: ({ signal }) => getCurrentWeather(location, signal),
})

export const forecastOptions = (coords: Coordinates) => queryOptions({
  queryKey: ['weather', 'forecast', coords.lat, coords.lon],
  queryFn: ({ signal }) => getForecast(coords, signal),
})

export const nearbyOptions = (place: Place) => queryOptions({
  queryKey: ['weather', 'nearby', place.lat, place.lon, place.query],
  queryFn: ({ signal }) => getNearbyPlaces(place, signal),
  staleTime: 30 * 60 * 1000,
})

export const placeOptions = (place: Place) => queryOptions({
  queryKey: ['weather', 'current', 'place', place.query, place.lat, place.lon],
  queryFn: ({ signal }) => getWeatherAtPlace(place, signal),
})
