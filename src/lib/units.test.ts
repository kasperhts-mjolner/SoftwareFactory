import { describe, expect, test } from 'vitest'
import {
  METERS_PER_KM,
  METERS_PER_MILE,
  detectUnitSystem,
  formatDistance,
  formatPace,
  metersToUnit,
} from './units'

describe('units', () => {
  test('converts metres to km and miles with the exact constants', () => {
    expect(METERS_PER_KM).toBe(1000)
    expect(METERS_PER_MILE).toBe(1609.344)
    expect(metersToUnit(1609.344, 'imperial')).toBe(1)
    expect(formatDistance(1609.344, 'imperial', 'en-US')).toBe('1.00 mi')
    expect(formatDistance(10000, 'metric', 'en-US')).toBe('10.00 km')
    expect(formatDistance(10000, 'imperial', 'en-US')).toBe('6.21 mi')
  })

  test('formatPace gives 5:30 /km and 8:51 /mi for 5 km in 27:30', () => {
    const run = { meters: 5000, seconds: 1650 }
    expect(formatPace(run, 'metric')).toBe('5:30 /km')
    expect(formatPace(run, 'imperial')).toBe('8:51 /mi')
    expect(formatPace(0.33, 'metric')).toBe('5:30 /km')
  })

  test('pace rounding carries 59.6 s to the next minute', () => {
    expect(formatPace({ meters: 1000, seconds: 329.6 }, 'metric')).toBe(
      '5:30 /km',
    )
    expect(formatPace({ meters: 1000, seconds: 359.6 }, 'metric')).toBe(
      '6:00 /km',
    )
  })

  test('zero, NaN and Infinity inputs give placeholders', () => {
    expect(formatPace({ meters: 0, seconds: 100 }, 'metric')).toBe('--:--')
    expect(formatPace({ meters: 1000, seconds: 0 }, 'metric')).toBe('--:--')
    expect(formatPace({ meters: NaN, seconds: 100 }, 'metric')).toBe('--:--')
    expect(formatPace(Infinity, 'imperial')).toBe('--:--')
    expect(formatDistance(NaN, 'metric', 'en-US')).toBe('0.00 km')
    expect(formatDistance(0, 'imperial', 'en-US')).toBe('0.00 mi')
  })

  test('pace over 60 minutes keeps the m:ss format', () => {
    expect(formatPace({ meters: 1000, seconds: 3730 }, 'metric')).toBe(
      '62:10 /km',
    )
  })

  test('formatDistance uses locale separators for en-US, da-DK, de-DE', () => {
    expect(formatDistance(10000, 'metric', 'en-US')).toBe('10.00 km')
    expect(formatDistance(10000, 'metric', 'da-DK')).toBe('10,00 km')
    expect(formatDistance(5000, 'metric', 'de-DE')).toBe('5,00 km')
    expect(formatDistance(5000, 'metric', '')).toBe('5.00 km')
  })

  test('detectUnitSystem: en-US is imperial; others are metric', () => {
    expect(detectUnitSystem('en-US')).toBe('imperial')
    expect(detectUnitSystem('en')).toBe('imperial')
    expect(detectUnitSystem('en-LR')).toBe('imperial')
    expect(detectUnitSystem('my-MM')).toBe('imperial')
    expect(detectUnitSystem('en-GB')).toBe('metric')
    expect(detectUnitSystem('da-DK')).toBe('metric')
    expect(detectUnitSystem('de-DE')).toBe('metric')
    expect(detectUnitSystem('')).toBe('metric')
    expect(detectUnitSystem('xx-invalid')).toBe('metric')
  })
})
