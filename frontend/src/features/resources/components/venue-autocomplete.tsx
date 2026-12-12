import { useQuery } from "@tanstack/react-query"
import { LoaderCircle, MapPin, Search } from "lucide-react"
import { useEffect, useId, useState } from "react"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useI18n } from "@/features/i18n/i18n-provider"
import { T } from "@/features/i18n/translated-text"
import { searchVenueSuggestions } from "@/features/resources/api/resources-api"
import type { VenueSuggestion } from "@/features/resources/types/resource"

const minimumSearchLength = 3
const debounceMilliseconds = 400

interface VenueAutocompleteProps {
  organizationId: string
  onSelect: (suggestion: VenueSuggestion) => void
}

export function VenueAutocomplete({ organizationId, onSelect }: VenueAutocompleteProps) {
  const { locale, tr } = useI18n()
  const [searchText, setSearchText] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const resultsId = useId()
  const trimmedSearch = searchText.trim()

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setDebouncedSearch(trimmedSearch.length >= minimumSearchLength ? trimmedSearch : ""),
      debounceMilliseconds,
    )
    return () => window.clearTimeout(timeout)
  }, [trimmedSearch])

  const suggestions = useQuery({
    queryKey: ["organizations", organizationId, "venue-suggestions", debouncedSearch, locale],
    queryFn: () => searchVenueSuggestions(organizationId, debouncedSearch, locale),
    enabled: debouncedSearch.length >= minimumSearchLength && debouncedSearch === trimmedSearch,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const selectSuggestion = (suggestion: VenueSuggestion) => {
    onSelect(suggestion)
    setSearchText(suggestion.name)
    setDebouncedSearch("")
  }

  const showResults = debouncedSearch.length >= minimumSearchLength && debouncedSearch === trimmedSearch

  return <div className="space-y-2 rounded-lg border bg-muted/15 p-3">
    <Field label="Find a venue" htmlFor="venue-place-search">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-3 size-4 text-muted-foreground" />
        <Input
          aria-autocomplete="list"
          aria-controls={resultsId}
          aria-expanded={showResults}
          autoComplete="off"
          className="ps-9"
          id="venue-place-search"
          onChange={(event) => setSearchText(event.target.value)}
          placeholder={tr("Search by venue name or address…")}
          role="combobox"
          value={searchText}
        />
      </div>
    </Field>
    <p className="text-xs text-muted-foreground"><T>Select a suggestion to fill the venue details, then review them before creating it.</T></p>

    {showResults && <div className="overflow-hidden rounded-md border bg-background shadow-sm" id={resultsId} role="listbox">
      {suggestions.isFetching && <div className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /><T>Searching places…</T></div>}
      {suggestions.isError && <p className="px-3 py-3 text-sm text-destructive" role="alert"><T>Place suggestions could not be loaded. You can still enter the venue manually.</T></p>}
      {!suggestions.isFetching && !suggestions.isError && suggestions.data?.length === 0 && <p className="px-3 py-3 text-sm text-muted-foreground"><T>No matching places found.</T></p>}
      {!suggestions.isFetching && suggestions.data?.map((suggestion) => <button
        className="flex w-full gap-3 border-b px-3 py-3 text-start transition-colors last:border-0 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
        key={suggestion.id}
        onClick={() => selectSuggestion(suggestion)}
        role="option"
        type="button"
      >
        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
        <span><span className="block text-sm font-medium">{suggestion.name}</span><span className="mt-1 block text-xs text-muted-foreground">{suggestion.formattedAddress}</span></span>
      </button>)}
    </div>}

    <p className="text-[0.6875rem] text-muted-foreground"><a className="underline-offset-2 hover:underline" href="https://www.geoapify.com/" rel="noreferrer" target="_blank"><T>Powered by Geoapify</T></a></p>
  </div>
}
