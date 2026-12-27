import { useLayoutEffect, useState } from 'react'
import { siteConfig } from '../config/site'
import { readPref, resetAllPrefs, soundService, writePref } from '../services/audio'

export type PreferencesControls = {
  light: boolean
  sound: boolean
  volume: number
  toggleTheme: () => void
  toggleSound: () => void
  setVolume: (next: number) => void
  testSound: () => void
  resetPreferences: () => void
}

export function usePreferences(): PreferencesControls {
  const [light, setLight] = useState(
    () => readPref('theme', siteConfig.defaultTheme) === 'light',
  )
  const [soundState, setSoundState] = useState(() => soundService.getState())

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', light ? '#fafafa' : '#0b0b0b')
  }, [light])

  return {
    light,
    sound: soundState.enabled,
    volume: soundState.volume,
    toggleTheme() {
      const next = !light
      setLight(next)
      writePref('theme', next ? 'light' : 'dark')
      soundService.play('switch')
    },
    toggleSound() {
      const next = !soundState.enabled
      setSoundState(soundService.setEnabled(next, next))
    },
    setVolume(next: number) {
      setSoundState(soundService.setVolume(next))
    },
    testSound() {
      soundService.testSound()
    },
    resetPreferences() {
      resetAllPrefs()
      setLight(siteConfig.defaultTheme === 'light')
      setSoundState(soundService.reset())
      soundService.play('switch', { force: true })
    },
  }
}
