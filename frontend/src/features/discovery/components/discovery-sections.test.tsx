import { screen } from "@testing-library/react"
import { renderWithProviders } from "@/test/render"
import { DiscoverySections } from "@/features/discovery/components/discovery-sections"
import { getInternationalSports, getSportsNews } from "@/features/discovery/api/discovery-api"

vi.mock("@/features/discovery/api/discovery-api", () => ({ getInternationalSports: vi.fn(), getSportsNews: vi.fn() }))
vi.mock("motion/react", async (importOriginal) => ({ ...await importOriginal<typeof import("motion/react")>(), useInView: () => true }))

it("distinguishes external events and links headlines to their original publisher", async () => {
  vi.mocked(getInternationalSports).mockResolvedValue({ provider: "TheSportsDB", status: "READY", updatedAt: "2026-12-11T12:00:00Z", items: [{ id: "one", kind: "EVENT", title: "International match", description: "", sport: "Soccer", league: "League", date: "2027-01-12", venue: "Stadium", url: "https://www.thesportsdb.com/event/123", source: "TheSportsDB", image: null }] })
  vi.mocked(getSportsNews).mockResolvedValue({ provider: "GNews", status: "STALE", updatedAt: "2026-12-11T12:00:00Z", items: [{ id: "news", kind: "ARTICLE", title: "A sports headline", description: "A short description.", sport: "", league: "", date: "2026-12-11T09:00:00Z", venue: null, url: "https://publisher.test/article", source: "Independent Publisher", image: null }] })
  renderWithProviders(<DiscoverySections />)
  const article = await screen.findByRole("link", { name: "A sports headline" })
  expect(article).toHaveAttribute("href", "https://publisher.test/article")
  expect(article).toHaveAttribute("rel", "noopener noreferrer")
  expect(screen.getByText(/These events are not hosted on Competition Hub/)).toBeInTheDocument()
  expect(screen.getByText(/Showing cached content/)).toBeInTheDocument()
  expect(screen.queryByRole("link", { name: /register|join/i })).not.toBeInTheDocument()
})

it("handles disabled and failing providers without breaking other sections", async () => {
  vi.mocked(getInternationalSports).mockResolvedValue({ provider: "TheSportsDB", status: "DISABLED", updatedAt: null, items: [] })
  vi.mocked(getSportsNews).mockRejectedValue(new Error("offline"))
  renderWithProviders(<DiscoverySections />)
  expect(await screen.findByRole("heading", { name: "More sport is on the way." })).toBeInTheDocument()
  expect(await screen.findByRole("heading", { name: "Sports headlines will be back soon." })).toBeInTheDocument()
  expect(screen.queryByRole("status", { name: "Loading sports content" })).not.toBeInTheDocument()
})
