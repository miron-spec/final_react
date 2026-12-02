import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, CloudSun, Sun } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { DEFAULT_CITY } from '../api/cities'
import { provider } from '../api/weatherApi'
import { currentOptions, queryClient } from '../api/weatherQueries'
import { SearchCityForm } from '../components/SearchCityForm'
import { useInitialLocation } from '../hooks/useInitialLocation'
import type { WeatherContext } from '../hooks/useWeatherContext'
import type { TemperatureUnit } from '../types/weather'
import styles from '../styles.module.css'

function savedUnit(): TemperatureUnit {
  try {
    return localStorage.getItem('my-weather-unit') === 'F' ? 'F' : 'C'
  } catch {
    return 'C'
  }
}

export function RootLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const city = params.get('city')?.trim() ?? ''
  const weatherRoute = pathname === '/' || /^\/forecast\/?$/i.test(pathname)
  const coords = useInitialLocation(weatherRoute && !city)
  const [unit, setUnit] = useState<TemperatureUnit>(savedUnit)

  const current = useQuery({
    ...currentOptions(city ? { city } : coords ?? { city: DEFAULT_CITY }),
    enabled: weatherRoute && (Boolean(city) || coords !== undefined),
  })

  useEffect(() => {
    const canonical = current.data?.place.query
    if (!weatherRoute || city || !canonical) return

    queryClient.setQueryData(currentOptions({ city: canonical }).queryKey, current.data)
    setParams({ city: canonical }, { replace: true })
  }, [city, current.data, setParams, weatherRoute])

  function selectUnit(value: TemperatureUnit) {
    setUnit(value)
    try {
      localStorage.setItem('my-weather-unit', value)
    } catch {
      // The active unit still works when browser storage is unavailable.
    }
  }

  function setCity(nextCity: string) {
    if (!weatherRoute) {
      void navigate({ pathname: '/', search: new URLSearchParams({ city: nextCity }).toString() })
    } else if (nextCity !== city) {
      setParams({ city: nextCity })
    }
  }

  const citySearch = city ? '?' + new URLSearchParams({ city }).toString() : ''
  const context: WeatherContext = { city, current, unit, setCity }
  const searchValue = current.data ? current.data.place.name : city.split(',')[0]

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#content">До прогнозу</a>
      <header className={styles.header}>
        <div className={styles.topBar}>
          <Link to={'/' + citySearch} className={styles.brand}>
            <span className={styles.brandIcon}><CloudSun size={23} aria-hidden="true" /></span>
            <span>MY WEATHER</span>
          </Link>
          <SearchCityForm city={searchValue} onSearch={setCity} />
          <div className={styles.units} role="group" aria-label="Одиниці температури">
            {(['C', 'F'] as const).map((value) => (
              <button type="button" key={value} aria-pressed={unit === value} onClick={() => selectUnit(value)}>°{value}</button>
            ))}
          </div>
        </div>
      </header>
      <div className={styles.navBar}>
        <nav className={styles.nav} aria-label="Прогноз погоди">
          <NavLink end to={'/' + citySearch}><Sun size={18} aria-hidden="true" />Сьогодні</NavLink>
          <NavLink to={'/forecast' + citySearch}><CalendarDays size={17} aria-hidden="true" />На 5 днів</NavLink>
        </nav>
      </div>
      <main className={styles.content} id="content"><Outlet context={context} /></main>
      <footer className={styles.footer}>
        <span>My Weather</span>
        <span>Дані погоди · <a href={provider === 'OpenWeatherMap' ? 'https://openweathermap.org/' : 'https://open-meteo.com/'}>{provider}</a></span>
      </footer>
    </div>
  )
}
