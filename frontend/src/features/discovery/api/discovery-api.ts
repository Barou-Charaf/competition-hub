import { apiRequest } from "@/lib/api-client"
import type { DiscoveryFeed } from "@/features/discovery/types/discovery"
import type { Locale } from "@/features/i18n/i18n-provider"

export const getInternationalSports = (signal?: AbortSignal) =>
  apiRequest<DiscoveryFeed>("/api/public/discovery/sports", { signal, retryAuthentication: false })
export const getSportsNews = (locale: Locale, signal?: AbortSignal) =>
  apiRequest<DiscoveryFeed>(`/api/public/discovery/news?language=${locale}`, { signal, retryAuthentication: false })
