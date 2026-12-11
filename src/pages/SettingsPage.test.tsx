import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { useSettings } from '../state/settings'
import SettingsPage from './SettingsPage'

function setLocale(locale: string) {
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(locale)
}

beforeEach(() => {
  localStorage.clear()
  act(() => useSettings.setState({ unit: 'auto', saveFailed: false }))
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('SettingsPage', () => {
  test('the Automatic label reflects the locale', () => {
    setLocale('da-DK')
    const { unmount } = render(<SettingsPage />)
    expect(screen.getByLabelText('Automatic (kilometres)')).toBeChecked()
    expect(screen.getByText(/Example:/)).toHaveTextContent(
      'Example: 5,00 km at 5:30 /km',
    )
    unmount()

    setLocale('en-US')
    render(<SettingsPage />)
    expect(screen.getByLabelText('Automatic (miles)')).toBeChecked()
    expect(screen.getByText(/Example:/)).toHaveTextContent(
      'Example: 3.11 mi at 8:51 /mi',
    )
  })

  test('selecting an option updates the preview with no save button', async () => {
    setLocale('da-DK')
    render(<SettingsPage />)
    await userEvent.click(screen.getByLabelText('Miles (mi, min/mi)'))
    expect(screen.getByText(/Example:/)).toHaveTextContent('3,11 mi')
    expect(screen.getByText(/Example:/)).toHaveTextContent('/mi')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Kilometres (km, min/km)'))
    expect(screen.getByText(/Example:/)).toHaveTextContent('5,00 km')
  })

  test('the radio group is operable by keyboard and has an accessible name', async () => {
    setLocale('da-DK')
    render(<SettingsPage />)
    expect(screen.getByRole('group', { name: 'Units' })).toBeInTheDocument()
    const auto = screen.getByLabelText('Automatic (kilometres)')
    auto.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Kilometres (km, min/km)')).toBeChecked()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByLabelText('Miles (mi, min/mi)')).toBeChecked()
  })

  test('shows the "could not be saved" note when storage fails', async () => {
    setLocale('da-DK')
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    render(<SettingsPage />)
    expect(screen.queryByText(/could not be saved/)).not.toBeInTheDocument()
    await userEvent.click(screen.getByLabelText('Miles (mi, min/mi)'))
    expect(screen.getByLabelText('Miles (mi, min/mi)')).toBeChecked()
    expect(
      screen.getByText('Your choice could not be saved on this device.'),
    ).toBeVisible()
  })
})
