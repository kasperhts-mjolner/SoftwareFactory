import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useSettings } from '../state/settings'
import Distance from './Distance'

beforeEach(() => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
  localStorage.clear()
  act(() => useSettings.setState({ unit: 'metric' }))
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Distance', () => {
  test('renders km or mi from the same meters when the unit changes', () => {
    render(
      <p data-testid="d">
        <Distance meters={10000} />
      </p>,
    )
    expect(screen.getByTestId('d')).toHaveTextContent('10.00 km')
    act(() => useSettings.getState().setUnit('imperial'))
    expect(screen.getByTestId('d')).toHaveTextContent('6.21 mi')
    act(() => useSettings.getState().setUnit('metric'))
    expect(screen.getByTestId('d')).toHaveTextContent('10.00 km')
  })
})
