import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, HelpCircle, Moon, Sun } from 'lucide-react'
import type { WeatherKind } from '../types/weather'
import styles from '../styles.module.css'

const icons = {
  sun: Sun, moon: Moon, partly: CloudSun, 'partly-night': CloudMoon,
  cloud: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, snow: CloudSnow,
  storm: CloudLightning, unknown: HelpCircle,
}

const colorClass: Record<WeatherKind, string> = {
  sun: styles.warmIcon, moon: styles.moonIcon, partly: styles.warmIcon, 'partly-night': styles.moonIcon,
  cloud: styles.cloudIcon, fog: styles.cloudIcon, drizzle: styles.rainIcon, rain: styles.rainIcon,
  snow: styles.rainIcon, storm: styles.moonIcon, unknown: styles.cloudIcon,
}

export function WeatherIcon({ kind, size = 34 }: { kind: WeatherKind; size?: number }) {
  const Icon = icons[kind]
  return <Icon className={colorClass[kind]} size={size} strokeWidth={1.65} aria-hidden="true" />
}
