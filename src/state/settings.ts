import { create } from 'zustand'
import { persist, type PersistStorage } from 'zustand/middleware'
import { detectUnitSystem, type UnitSystem } from '../lib/units'

export type UnitSetting = 'auto' | UnitSystem

export const SETTINGS_KEY = 'runtracker.settings.v1'

interface SettingsState {
  unit: UnitSetting
  saveFailed: boolean
  setUnit: (unit: UnitSetting) => void
}

function isUnitSetting(value: unknown): value is UnitSetting {
  return value === 'auto' || value === 'metric' || value === 'imperial'
}

// Storage wrapper that never throws: read errors and corrupt data mean "no
// saved value", write errors raise the `saveFailed` flag.
const storage: PersistStorage<Pick<SettingsState, 'unit'>> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name)
      return raw === null ? null : JSON.parse(raw)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    let failed = false
    try {
      localStorage.setItem(name, JSON.stringify(value))
    } catch {
      failed = true
    }
    if (useSettings.getState().saveFailed !== failed) {
      useSettings.setState({ saveFailed: failed })
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      // ignore
    }
  },
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      unit: 'auto',
      saveFailed: false,
      setUnit: (unit) => set({ unit }),
    }),
    {
      name: SETTINGS_KEY,
      storage,
      partialize: (state) => ({ unit: state.unit }),
      merge: (persisted, current) => {
        const unit = (persisted as { unit?: unknown } | null)?.unit
        return { ...current, unit: isUnitSetting(unit) ? unit : 'auto' }
      },
    },
  ),
)

// Keep other tabs in sync: re-hydrate when another tab writes the setting.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === SETTINGS_KEY || event.key === null) {
      void useSettings.persist.rehydrate()
    }
  })
}

export function currentLocale(): string {
  return typeof navigator === 'undefined' ? '' : navigator.language
}

export function resolveUnitSystem(unit: UnitSetting): UnitSystem {
  return unit === 'auto' ? detectUnitSystem(currentLocale()) : unit
}

/** The unit system in effect: the saved choice, or the locale when `auto`. */
export function useUnitSystem(): UnitSystem {
  const unit = useSettings((state) => state.unit)
  return resolveUnitSystem(unit)
}
