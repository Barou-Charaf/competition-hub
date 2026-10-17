import { QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { Toaster } from "sonner"
import { queryClient } from "@/app/query-client"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { AuthProvider } from "@/features/auth/components/auth-provider"
import { I18nProvider } from "@/features/i18n/i18n-provider"

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
          <Toaster closeButton position="top-right" richColors />
        </QueryClientProvider>
      </ThemeProvider>
    </I18nProvider>
  )
}
