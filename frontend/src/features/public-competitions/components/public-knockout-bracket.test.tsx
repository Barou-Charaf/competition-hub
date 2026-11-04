import { screen } from "@testing-library/react"
import { PublicKnockoutBracket } from "@/features/public-competitions/components/public-knockout-bracket"
import { renderWithProviders } from "@/test/render"
import type { ScheduleAssignment } from "@/features/scheduling/types/scheduling"
import type { SportMatch } from "@/features/sports/types/sports"

const match = (id: string, matchNumber: number, roundNumber: number, overrides: Partial<SportMatch> = {}): SportMatch => ({
  id, activityId: `activity-${id}`, homeParticipantId: null, homeParticipantName: null,
  awayParticipantId: null, awayParticipantName: null, homeSourceMatchId: null, awaySourceMatchId: null,
  homeScore: null, awayScore: null, winnerParticipantId: null, winnerParticipantName: null,
  status: "CREATED", roundNumber, matchNumber, scheduledStartAt: null, scheduledEndAt: null,
  actualStartedAt: null, actualEndedAt: null, startAllowed: false, earlyStart: false,
  startBlockedReason: null, earliestStartAt: null, ...overrides,
})

const matches = [
  match("m1", 1, 1, { homeParticipantName: "Ahmed", awayParticipantName: "Omar" }),
  match("m2", 2, 1, { homeParticipantName: "Imad", awayParticipantName: "Youssef" }),
  match("m3", 3, 1, { homeParticipantName: "Anwar", awayParticipantName: "Khalid" }),
  match("m4", 4, 1, { homeParticipantName: "Issam", awayParticipantName: "Moha" }),
  match("m5", 5, 2, { homeSourceMatchId: "m1", awaySourceMatchId: "m2" }),
  match("m6", 6, 2, { homeSourceMatchId: "m3", awaySourceMatchId: "m4" }),
  match("m7", 7, 3, { homeSourceMatchId: "m5", awaySourceMatchId: "m6" }),
]

const assignments = matches.map((item, index): ScheduleAssignment => ({
  activityId: item.activityId, activityType: "SPORT_MATCH", activitySequence: index + 1,
  resourceId: "mat-1", resourceName: "Mat 1", resourceType: "MAT", staffId: null,
  staffRole: null, staffUserId: null, staffName: null, judgeStaffId: null, judgeUserId: null,
  judgeName: null, startAt: `2026-10-27T0${index + 1}:00:00Z`, endAt: `2026-10-27T0${index + 1}:08:00Z`,
}))

describe("public knockout bracket", () => {
  it("places opening matches on both sides of a centered final and displays participant pairings", () => {
    renderWithProviders(<PublicKnockoutBracket assignments={assignments} matches={matches} />)

    const leftOpeningMatch = screen.getByLabelText("Match 1: Ahmed vs Omar")
    const rightOpeningMatch = screen.getByLabelText("Match 3: Anwar vs Khalid")
    const final = screen.getByLabelText("Match 7: Winner of match 5 vs Winner of match 6")
    expect(leftOpeningMatch).toHaveTextContent("Ahmed vs Omar")
    expect(final).toHaveTextContent("Winner of match 5 vs Winner of match 6")
    expect(Number.parseFloat(leftOpeningMatch.style.left)).toBeLessThan(Number.parseFloat(final.style.left))
    expect(Number.parseFloat(rightOpeningMatch.style.left)).toBeGreaterThan(Number.parseFloat(final.style.left))
    expect(screen.getByTestId("bracket-connectors").querySelectorAll("path")).toHaveLength(6)
  })
})
