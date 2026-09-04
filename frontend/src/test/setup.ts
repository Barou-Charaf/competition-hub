import "@testing-library/jest-dom/vitest"
import { afterEach, vi } from "vitest"
import { cleanup } from "@testing-library/react"

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

class IntersectionObserverMock implements IntersectionObserver {
  readonly root = null
  readonly rootMargin = "0px"
  readonly scrollMargin = "0px"
  readonly thresholds = [0]
  disconnect() { /* no-op in jsdom */ }
  observe() { /* no-op in jsdom */ }
  takeRecords() { return [] }
  unobserve() { /* no-op in jsdom */ }
}

vi.stubGlobal("IntersectionObserver", IntersectionObserverMock)

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})
