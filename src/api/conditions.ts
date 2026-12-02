import type { Condition, WeatherKind } from '../types/weather'

const labels: Record<WeatherKind, string> = {
  sun: 'Ясно', moon: 'Ясно', partly: 'Мінлива хмарність',
  'partly-night': 'Мінлива хмарність', cloud: 'Хмарно', fog: 'Туман',
  drizzle: 'Мряка', rain: 'Дощ', snow: 'Сніг', storm: 'Гроза', unknown: 'Немає опису',
}

function condition(kind: WeatherKind): Condition {
  return { kind, label: labels[kind] }
}

export function meteoCondition(code: number, isDay: number): Condition {
  if (code === 0) return condition(isDay ? 'sun' : 'moon')
  if (code === 1 || code === 2) return condition(isDay ? 'partly' : 'partly-night')
  if (code === 3) return condition('cloud')
  if (code === 45 || code === 48) return condition('fog')
  if (code >= 51 && code <= 57) return condition('drizzle')
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return condition('rain')
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return condition('snow')
  if (code >= 95 && code <= 99) return condition('storm')
  return condition('unknown')
}

const openWeatherIcons: Record<string, WeatherKind> = {
  '01d': 'sun', '01n': 'moon', '02d': 'partly', '02n': 'partly-night',
  '03': 'cloud', '04': 'cloud', '09': 'drizzle', '10': 'rain',
  '11': 'storm', '13': 'snow', '50': 'fog',
}

export function openWeatherCondition(entry?: { icon: string; description: string }): Condition {
  if (!entry) return condition('unknown')
  const kind = openWeatherIcons[entry.icon] ?? openWeatherIcons[entry.icon.slice(0, 2)] ?? 'unknown'
  const { description } = entry
  return { kind, label: description ? description[0].toLocaleUpperCase('uk') + description.slice(1) : labels[kind] }
}
