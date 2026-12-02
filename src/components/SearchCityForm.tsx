import { useEffect } from 'react'
import { Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import styles from '../styles.module.css'

const schema = z.object({
  city: z.string().trim()
    .min(2, 'Введіть щонайменше 2 символи.')
    .max(100, 'Назва міста може містити до 100 символів.')
    .refine((city) => /\p{L}/u.test(city), 'Вкажіть назву міста літерами.'),
})

type SearchValues = z.infer<typeof schema>

interface SearchCityFormProps {
  city: string
  onSearch: (city: string) => void
}

export function SearchCityForm({ city, onSearch }: SearchCityFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<SearchValues>({ resolver: zodResolver(schema), defaultValues: { city } })

  useEffect(() => {
    reset({ city })
  }, [city, reset])

  return (
    <form className={styles.search} onSubmit={handleSubmit(({ city }) => onSearch(city))} noValidate>
      <label className={styles.srOnly} htmlFor="city">Місто</label>
      <div className={styles.searchControl}>
        <Search size={19} aria-hidden="true" />
        <input id="city" placeholder="Введіть місто" type="search" autoComplete="off"
          aria-invalid={Boolean(errors.city)} aria-describedby={errors.city ? 'city-error' : undefined}
          {...register('city')} />
        <button type="submit" disabled={isSubmitting}>Знайти</button>
      </div>
      {errors.city && <span className={styles.searchError} id="city-error" role="alert">{errors.city.message}</span>}
    </form>
  )
}
