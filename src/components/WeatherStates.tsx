import { CloudAlert, CloudOff, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'
import { DEFAULT_CITY } from '../api/cities'
import { isCityNotFound, weatherErrorMessage } from '../api/weatherErrors'
import styles from '../styles.module.css'

export function WeatherLoading({ label = 'Завантажуємо прогноз…' }: { label?: string }) {
  return <div className={styles.loading} role="status"><LoaderCircle size={20} aria-hidden="true" />{label}</div>
}

export function WeatherProblem({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div className={styles.problem} role="alert">
      <CloudAlert size={32} aria-hidden="true" />
      <p>{weatherErrorMessage(error)}</p>
      <button className={styles.actionButton} type="button" onClick={retry}>Спробувати ще раз</button>
    </div>
  )
}

export function ForecastError({ city, error, retry, setCity }: {
  city: string
  error: unknown
  retry: () => void
  setCity: (city: string) => void
}) {
  if (isCityNotFound(error)) {
    return (
      <section className={styles.notFound}>
        <div className={styles.errorArt} aria-hidden="true"><span>4</span><CloudOff size={55} /><span>4</span></div>
        <h1>Місто не знайдено</h1>
        <p role="alert">Пошук «{city}» не дав результатів. Перевірте назву або введіть інше місто.</p>
        <button className={styles.actionButton} type="button" onClick={() => setCity(DEFAULT_CITY)}>Погода в Києві</button>
      </section>
    )
  }

  return <section className={styles.panel}><h1 className={styles.problemTitle}>Прогноз недоступний</h1><WeatherProblem error={error} retry={retry} /></section>
}

export function RouteError({ missing }: { missing?: boolean }) {
  return (
    <section className={styles.notFound}>
      <div className={styles.errorArt} aria-hidden="true">{missing ? '404' : <CloudAlert size={57} />}</div>
      <h1>{missing ? 'Сторінку не знайдено' : 'Виникла помилка'}</h1>
      <p>{missing ? 'Перевірте адресу або поверніться до прогнозу на сьогодні.' : 'Поверніться до прогнозу та спробуйте ще раз.'}</p>
      <Link className={styles.actionButton} to="/">До прогнозу</Link>
    </section>
  )
}
