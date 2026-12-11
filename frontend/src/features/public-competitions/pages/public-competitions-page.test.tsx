import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderWithProviders } from "@/test/render"
import { PublicCompetitionsPage } from "@/features/public-competitions/pages/public-competitions-page"
import { listPublicCompetitions } from "@/features/public-competitions/api/public-competitions-api"
import type { Competition } from "@/features/competitions/types/competition"

vi.mock("@/features/public-competitions/api/public-competitions-api", () => ({ listPublicCompetitions: vi.fn() }))
const competition: Competition = { id: "one", organizationId: "org", slug: "boxing-cup", name: "City Boxing Cup", description: "Boxing for local clubs.", sportCode: "BOXING", sportName: "Boxing", type: "SPORT", startDate: "2027-01-12", endDate: "2027-01-13", registrationStart: "2026-12-01T00:00:00Z", registrationEnd: "2027-01-01T00:00:00Z", maxParticipants: 16, visibility: "PUBLIC", status: "REGISTRATION_OPEN", version: 0 }
const page = { content: [competition], totalElements: 13, totalPages: 2, number: 0, size: 12, first: true, last: false, empty: false }

it("uses the configured sport image, retains detail links, and filters across server pages", async () => {
  vi.mocked(listPublicCompetitions).mockResolvedValue(page)
  const user = userEvent.setup()
  const { container } = renderWithProviders(<PublicCompetitionsPage />)
  expect(await screen.findByRole("heading", { name: "City Boxing Cup" }, { timeout: 10000 })).toBeInTheDocument()
  expect(screen.getByRole("link", { name: "View competition" })).toHaveAttribute("href", "/competitions/boxing-cup")
  expect(container.querySelector(".hosted-card img")).toHaveAttribute("src", "/images/sports/boxing.webp")
  await user.click(screen.getByRole("button", { name: "Next" }))
  await waitFor(() => expect(listPublicCompetitions).toHaveBeenLastCalledWith(1, 12, ""))
  await user.click(screen.getByRole("button", { name: "Taekwondo" }))
  await waitFor(() => expect(listPublicCompetitions).toHaveBeenLastCalledWith(0, 12, "TAEKWONDO"))
  expect(screen.getByRole("button", { name: "Taekwondo" })).toHaveAttribute("aria-pressed", "true")
  expect(screen.getByRole("combobox", { name: "Filter by sport" })).toHaveValue("TAEKWONDO")
}, 20000)

it("shows an honest empty state rather than inventing competition cards", async () => {
  vi.mocked(listPublicCompetitions).mockResolvedValue({ ...page, content: [], totalElements: 0, totalPages: 0, last: true, empty: true })
  renderWithProviders(<PublicCompetitionsPage />)
  expect(await screen.findByRole("heading", { name: "No public competitions yet" })).toBeInTheDocument()
  expect(screen.queryByRole("link", { name: "View competition" })).not.toBeInTheDocument()
})

it("offers retry after a catalog failure without removing the sports navigation", async () => {
  vi.mocked(listPublicCompetitions).mockRejectedValue(new Error("offline"))
  renderWithProviders(<PublicCompetitionsPage />)
  expect(await screen.findByRole("button", { name: "Try again" })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: "Arm wrestling" })).toBeInTheDocument()
})
