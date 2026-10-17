/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { en, messages, type TranslationKey } from "@/features/i18n/messages"
import { phraseMessages } from "@/features/i18n/phrases"

export type Locale = "en" | "fr" | "ar"
const storageKey = "competition-hub-locale"
const normalizedPhraseMessages = Object.fromEntries(
  Object.entries(phraseMessages).map(([locale, catalog]) => [
    locale,
    Object.fromEntries(Object.entries(catalog).map(([key, value]) => [key.toLocaleLowerCase(locale), value])),
  ]),
) as Record<Exclude<Locale, "en">, Record<string, string>>

function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "fr" || value === "ar"
}

function preferredLocale(): Locale {
  if (typeof window === "undefined") return "en"
  const stored = window.localStorage.getItem(storageKey)
  if (isLocale(stored)) return stored
  const browserLocale = window.navigator.languages?.[0] ?? window.navigator.language
  const language = browserLocale?.split("-")[0]
  return isLocale(language) ? language : "en"
}

function interpolate(message: string, values?: Record<string, string | number>) {
  if (!values) return message
  return message.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(values[key] ?? `{{${key}}}`))
}

type DateValue = Date | string | number
type I18nContextValue = {
  locale: Locale
  direction: "ltr" | "rtl"
  setLocale: (locale: Locale) => void
  t: (key: TranslationKey, values?: Record<string, string | number>) => string
  tr: (english: string, values?: Record<string, string | number>) => string
  formatDate: (value: DateValue, options?: Intl.DateTimeFormatOptions) => string
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
}

const defaultValue: I18nContextValue = {
  locale: "en", direction: "ltr", setLocale: () => undefined,
  t: (key, values) => interpolate(en[key], values),
  tr: (english, values) => interpolate(english, values),
  formatDate: (value, options) => new Intl.DateTimeFormat("en", options).format(new Date(value)),
  formatNumber: (value, options) => new Intl.NumberFormat("en", options).format(value),
}

const I18nContext = createContext<I18nContextValue>(defaultValue)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(preferredLocale)
  const direction = locale === "ar" ? "rtl" : "ltr"

  useEffect(() => {
    window.localStorage.setItem(storageKey, locale)
    document.documentElement.lang = locale
    document.documentElement.dir = direction
  }, [direction, locale])

  const value = useMemo<I18nContextValue>(() => ({
    locale, direction, setLocale,
    t: (key, values) => interpolate(messages[locale][key] ?? en[key], values),
    tr: (english, values) => interpolate(locale === "en" ? english : phraseMessages[locale][english] ?? normalizedPhraseMessages[locale][english.toLocaleLowerCase(locale)] ?? english, values),
    formatDate: (date, options = { dateStyle: "medium" }) => new Intl.DateTimeFormat(locale, options).format(new Date(date)),
    formatNumber: (number, options) => new Intl.NumberFormat(locale, options).format(number),
  }), [direction, locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}
