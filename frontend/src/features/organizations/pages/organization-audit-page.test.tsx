import { screen } from "@testing-library/react"
import { I18nProvider } from "@/features/i18n/i18n-provider"
import { OrganizationAuditPage } from "@/features/organizations/pages/organization-audit-page"
import { renderWithProviders } from "@/test/render"

const actorId = "8b584df6-f37f-491a-beef-b89f982fa461"

vi.mock("@/features/organizations/hooks/use-organization-workspace", () => ({
  useOrganizationWorkspace: () => ({ organization: { id: "organization-1" } }),
}))

vi.mock("@/features/organizations/api/organizations-api", () => ({
  listOrganizationAuditLogs: async () => ({
    content: [{
      id: "audit-1",
      actorUserId: actorId,
      actorName: "سلمى المنظمة",
      action: "VENUE_CREATED",
      entityType: "VENUE",
      entityId: "venue-1",
      occurredAt: "2026-10-18T10:00:00Z",
    }],
    number: 0,
    totalPages: 1,
    first: true,
    last: true,
  }),
}))

describe("organization audit history", () => {
  it("localizes action labels and displays the actor name instead of their UUID", async () => {
    localStorage.setItem("competition-hub-locale", "ar")
    renderWithProviders(<I18nProvider><OrganizationAuditPage /></I18nProvider>)

    expect(await screen.findByText("تم إنشاء الموقع")).toBeInTheDocument()
    expect(screen.getByText("المنفذ: سلمى المنظمة")).toBeInTheDocument()
    expect(screen.queryByText(actorId)).not.toBeInTheDocument()
  })
})
