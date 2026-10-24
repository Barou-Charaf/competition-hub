import { screen, within } from "@testing-library/react"
import { PublicStandingsTable } from "@/features/public-competitions/components/public-standings-table"
import { renderWithProviders } from "@/test/render"

const rows = [
  { participantId: "team-1", displayName: "Atlas Lions", played: 3, won: 3, drawn: 0, lost: 0, goalsFor: 8, goalsAgainst: 1, goalDifference: 7, points: 9 },
  { participantId: "team-2", displayName: "Rif United", played: 3, won: 2, drawn: 0, lost: 1, goalsFor: 5, goalsAgainst: 3, goalDifference: 2, points: 6 },
]

describe("public standings table", () => {
  it("hides rankings while the competition is not finished", () => {
    renderWithProviders(<PublicStandingsTable rows={rows} showPositions={false} />)

    const table = screen.getByRole("table", { name: "Standings" })
    expect(within(table).queryByText("#")).not.toBeInTheDocument()
    expect(screen.queryByLabelText("Position 1")).not.toBeInTheDocument()
    expect(within(table).getByText("Played")).toBeInTheDocument()
    expect(within(table).getByText("Points")).toBeInTheDocument()
    expect(within(table).getByText("Atlas Lions")).toBeInTheDocument()
  })

  it("shows final positions after the competition is finished", () => {
    renderWithProviders(<PublicStandingsTable rows={rows} showPositions />)

    expect(screen.getByText("#")).toBeInTheDocument()
    expect(screen.getByLabelText("Position 1")).toBeInTheDocument()
    expect(screen.getByLabelText("Position 2")).toBeInTheDocument()
  })
})
