import axios from 'axios'

export class CityNotFoundError extends Error {
  constructor() {
    super('Місто не знайдено')
    this.name = 'CityNotFoundError'
  }
}

export const httpStatus = (error: unknown) => axios.isAxiosError(error) ? error.response?.status : undefined
export const isCityNotFound = (error: unknown) => error instanceof CityNotFoundError || httpStatus(error) === 404

export function weatherErrorMessage(error: unknown) {
  const status = httpStatus(error)
  if (status === 401 || status === 403) return 'Перевірте, чи активований ключ OpenWeatherMap у налаштуваннях проєкту.'
  if (status === 429) return 'Сервіс тимчасово обмежив кількість запитів. Спробуйте пізніше.'
  return 'Не вдалося отримати дані про погоду. Перевірте з’єднання та спробуйте ще раз.'
}
