import { useEffect, useState } from 'react'
import type { Coordinates } from '../types/weather'

let initialLocation: Promise<Coordinates | null> | undefined

function getInitialLocation(): Promise<Coordinates | null> {
  initialLocation ??= new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }

    const timer = window.setTimeout(() => resolve(null), 6500)
    function finish(value: Coordinates | null) {
      window.clearTimeout(timer)
      resolve(value)
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => finish({ lat: Number(coords.latitude.toFixed(3)), lon: Number(coords.longitude.toFixed(3)) }),
      () => finish(null),
      { timeout: 6000, maximumAge: 5 * 60 * 1000 },
    )
  })
  return initialLocation
}

export function useInitialLocation(enabled: boolean) {
  const [location, setLocation] = useState<Coordinates | null>()
  useEffect(() => {
    if (!enabled) return
    let active = true
    void getInitialLocation().then((result) => {
      if (active) setLocation(result)
    })
    return () => { active = false }
  }, [enabled])
  return location
}
