import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useSettings } from '../state/settings'
import Pace from './Pace'

beforeEach(() => {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('da-DK')
  localStorage.clear()
  act(() => useSettings.setState({ unit: 'auto' }))
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Pace', () => {
  test('renders the correct suffix and --:-- for zero distance', () => {
    const { rerender } = render(
      <p data-testid="p">
        <Pace meters={5000} seconds={1650} />
      </p>,
    )
    expect(screen.getByTestId('p')).toHaveTextContent('5:30 /km')
    act(() => useSettings.getState().setUnit('imperial'))
    expect(screen.getByTestId('p')).toHaveTextContent('8:51 /mi')

    rerender(
      <p data-testid="p">
        <Pace meters={0} seconds={10} />
      </p>,
    )
    expect(screen.getByTestId('p')).toHaveTextContent('--:--')
  })
})
