import { createBrowserRouter, type LoaderFunctionArgs } from 'react-router'
import { currentOptions, forecastOptions, queryClient } from './api/weatherQueries'
import { RouteError, WeatherLoading } from './components/WeatherStates'
import { RootLayout } from './layouts/RootLayout'
import { ForecastPage } from './pages/ForecastPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { TodayPage } from './pages/TodayPage'

function warmWeatherCache({ request }: LoaderFunctionArgs) {
  const city = new URL(request.url).searchParams.get('city')?.trim()
  if (city) {
    // The route renders immediately while its queries share the loader's requests.
    void queryClient.ensureQueryData(currentOptions({ city }))
      .then(({ place }) => queryClient.prefetchQuery(forecastOptions(place)))
      .catch(() => undefined)
  }
  return null
}

export const router = createBrowserRouter([{
  path: '/',
  Component: RootLayout,
  HydrateFallback: WeatherLoading,
  ErrorBoundary: RouteError,
  children: [
    { index: true, Component: TodayPage, loader: warmWeatherCache },
    { path: 'forecast', Component: ForecastPage, loader: warmWeatherCache },
    { path: '*', Component: NotFoundPage },
  ],
}])
