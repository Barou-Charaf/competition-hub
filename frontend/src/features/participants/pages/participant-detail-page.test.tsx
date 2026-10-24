import { screen } from "@testing-library/react"
import { Route, Routes } from "react-router-dom"
import { ParticipantDetailPage } from "@/features/participants/pages/participant-detail-page"
import { renderWithProviders } from "@/test/render"

const ownerId = "11111111-1111-1111-1111-111111111111"
let currentUserId = ownerId
let capabilities: string[] = []
const participant = { id: "participant-1", competitionId: "competition-1", type: "TEAM", displayName: "Atlas Team", status: "PENDING", rejectionReason: null, registeredByUserId: ownerId, registeredAt: "2026-09-01T10:00:00Z", version: 0 }

vi.mock("@/features/auth/components/auth-provider", () => ({ useAuth: () => ({ user: { id: currentUserId } }) }))
vi.mock("@/features/organizations/api/organizations-api", () => ({ getOrganizationWorkspace: async () => ({ capabilities }) }))
vi.mock("@/features/competitions/api/competitions-api", () => ({ getCompetition: async () => ({ id: "competition-1", organizationId: "organization-1", status: "REGISTRATION_OPEN", maxParticipants: 8 }) }))
vi.mock("@/features/participants/api/participants-api", () => ({
  getParticipant: async () => participant,
  listCompetitionParticipants: async () => ({ content: [], totalElements: 0, totalPages: 0, number: 0, size: 100, first: true, last: true, empty: true }),
  listParticipantMembers: async () => [{ id: "member-1", participantId: "participant-1", userId: ownerId, role: "CAPTAIN", status: "ACTIVE", joinedAt: "2026-09-01T10:00:00Z" }],
  approveParticipant: vi.fn(), rejectParticipant: vi.fn(), withdrawParticipant: vi.fn(), addParticipantMember: vi.fn(), removeParticipantMember: vi.fn(),
}))

describe("participant detail permissions", () => {
  beforeEach(() => { currentUserId = ownerId; capabilities = [] })

  it("lets the registration owner manage the team and withdraw without review controls", async () => {
    renderWithProviders(<Routes><Route path="/competitions/:competitionId/participants/:participantId" element={<ParticipantDetailPage />} /></Routes>, { initialEntries: ["/competitions/competition-1/participants/participant-1"] })
    expect(await screen.findByRole("heading", { name: "Atlas Team" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Withdraw" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Add member" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument()
  })

  it("lets a competition manager review a pending registration", async () => {
    currentUserId = "22222222-2222-2222-2222-222222222222"
    capabilities = ["MANAGE_COMPETITIONS"]
    renderWithProviders(<Routes><Route path="/competitions/:competitionId/participants/:participantId" element={<ParticipantDetailPage />} /></Routes>, { initialEntries: ["/competitions/competition-1/participants/participant-1?organizationId=organization-1"] })
    expect(await screen.findByRole("button", { name: "Approve" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Withdraw" })).not.toBeInTheDocument()
  })
})
