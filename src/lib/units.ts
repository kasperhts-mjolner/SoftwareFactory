// Runs are always stored in SI units (metres, seconds).
// This module only converts and formats for display.

export type UnitSystem = 'metric' | 'imperial'

export const METERS_PER_KM = 1000
export const METERS_PER_MILE = 1609.344

export const PACE_PLACEHOLDER = '--:--'

const IMPERIAL_REGIONS = new Set(['US', 'LR', 'MM'])

/** Maps a BCP 47 locale to a unit system. Anything unknown or invalid is metric. */
export function detectUnitSystem(locale: string): UnitSystem {
  try {
    // maximize() fills in the likely region, so bare `en` becomes `en-US`.
    const region = new Intl.Locale(locale).maximize().region
    return region && IMPERIAL_REGIONS.has(region) ? 'imperial' : 'metric'
  } catch {
    return 'metric'
  }
}

export function metersToUnit(meters: number, system: UnitSystem): number {
  return meters / (system === 'imperial' ? METERS_PER_MILE : METERS_PER_KM)
}

export function distanceSuffix(system: UnitSystem): string {
  return system === 'imperial' ? 'mi' : 'km'
}

export function paceSuffix(system: UnitSystem): string {
  return system === 'imperial' ? '/mi' : '/km'
}

function makeNumberFormat(locale: string): Intl.NumberFormat {
  const options = { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  try {
    return new Intl.NumberFormat(locale, options)
  } catch {
    return new Intl.NumberFormat('en', options)
  }
}

export function formatDistance(
  meters: number,
  system: UnitSystem,
  locale: string,
): string {
  const value = Number.isFinite(meters) && meters > 0 ? meters : 0
  const text = makeNumberFormat(locale).format(metersToUnit(value, system))
  return `${text} ${distanceSuffix(system)}`
}

export type PaceInput = number | { meters: number; seconds: number }

/** Pace as `m:ss /km` or `m:ss /mi`. Accepts seconds per metre or {meters, seconds}. */
export function formatPace(input: PaceInput, system: UnitSystem): string {
  const secondsPerMeter =
    typeof input === 'number' ? input : input.seconds / input.meters
  if (!Number.isFinite(secondsPerMeter) || secondsPerMeter <= 0) {
    return PACE_PLACEHOLDER
  }
  const unitMeters = system === 'imperial' ? METERS_PER_MILE : METERS_PER_KM
  // Round first so 329.6 s becomes 5:30, never 5:60.
  const total = Math.round(secondsPerMeter * unitMeters)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')} ${paceSuffix(system)}`
}
