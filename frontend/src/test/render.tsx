import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, type RenderOptions } from "@testing-library/react"
import type { ReactElement, ReactNode } from "react"
import { MemoryRouter } from "react-router-dom"
import { ThemeProvider } from "@/components/theme/theme-provider"

export function TestProviders({ children, initialEntries = ["/"] }: { children: ReactNode; initialEntries?: string[] }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return <ThemeProvider><QueryClientProvider client={client}><MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter></QueryClientProvider></ThemeProvider>
}

// eslint-disable-next-line react-refresh/only-export-components -- shared test render helper
export function renderWithProviders(element: ReactElement, options?: RenderOptions & { initialEntries?: string[] }) {
  const { initialEntries, ...renderOptions } = options ?? {}
  return render(element, { wrapper: ({ children }) => <TestProviders initialEntries={initialEntries}>{children}</TestProviders>, ...renderOptions })
}
