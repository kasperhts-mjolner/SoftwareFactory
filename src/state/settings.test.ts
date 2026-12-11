import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const KEY = 'runtracker.settings.v1'

function setLocale(locale: string) {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(locale)
}

async function load() {
  vi.resetModules()
  return import('./settings')
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('settings store', () => {
  test('defaults to auto and resolves from navigator.language', async () => {
    setLocale('da-DK')
    let mod = await load()
    expect(mod.useSettings.getState().unit).toBe('auto')
    expect(mod.resolveUnitSystem('auto')).toBe('metric')

    setLocale('en-US')
    mod = await load()
    expect(mod.resolveUnitSystem(mod.useSettings.getState().unit)).toBe(
      'imperial',
    )
  })

  test('an explicit choice overrides the locale and is written to localStorage', async () => {
    setLocale('da-DK')
    const mod = await load()
    mod.useSettings.getState().setUnit('imperial')
    expect(mod.resolveUnitSystem(mod.useSettings.getState().unit)).toBe(
      'imperial',
    )
    expect(JSON.parse(localStorage.getItem(KEY)!).state.unit).toBe('imperial')

    // Reload: the saved choice wins over the locale.
    const reloaded = await load()
    expect(reloaded.useSettings.getState().unit).toBe('imperial')
  })

  test('returning to auto follows the locale again', async () => {
    setLocale('da-DK')
    const mod = await load()
    mod.useSettings.getState().setUnit('imperial')
    mod.useSettings.getState().setUnit('auto')
    expect(mod.resolveUnitSystem(mod.useSettings.getState().unit)).toBe(
      'metric',
    )
  })

  test('a corrupt stored value falls back to auto', async () => {
    localStorage.setItem(KEY, '{not json')
    expect((await load()).useSettings.getState().unit).toBe('auto')

    localStorage.setItem(KEY, JSON.stringify({ state: { unit: 'furlongs' } }))
    expect((await load()).useSettings.getState().unit).toBe('auto')
  })

  test('a throwing setItem sets saveFailed and keeps the in-memory value', async () => {
    const mod = await load()
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    mod.useSettings.getState().setUnit('metric')
    expect(mod.useSettings.getState().unit).toBe('metric')
    expect(mod.useSettings.getState().saveFailed).toBe(true)
  })

  test('a storage event from another tab updates the store', async () => {
    const mod = await load()
    expect(mod.useSettings.getState().unit).toBe('auto')
    localStorage.setItem(
      KEY,
      JSON.stringify({ state: { unit: 'imperial' }, version: 0 }),
    )
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
    await vi.waitFor(() =>
      expect(mod.useSettings.getState().unit).toBe('imperial'),
    )
  })
})
