import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Test globals are off, so React Testing Library can't register this itself.
afterEach(() => {
  cleanup()
})
