import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ProfilePage } from "@/features/profile/pages/profile-page"
import { I18nProvider } from "@/features/i18n/i18n-provider"
import { renderWithProviders } from "@/test/render"

const updateAuthenticatedUser = vi.fn()
const clearSession = vi.fn()
const user = {
  id: "user-1",
  name: "Original Name",
  email: "user@example.com",
  emailVerified: true,
  enabled: true,
  platformRoles: [],
  createdAt: "2026-01-10T10:00:00Z",
  updatedAt: "2026-01-10T10:00:00Z",
}

vi.mock("@/features/auth/components/auth-provider", () => ({
  useAuth: () => ({ user, updateAuthenticatedUser, clearSession }),
}))

describe("profile management", () => {
  it("shows account facts and updates the editable display name", async () => {
    const updated = { ...user, name: "Updated Name", updatedAt: "2026-09-17T10:00:00Z" }
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(updated), { status: 200, headers: { "Content-Type": "application/json" } }))
    vi.stubGlobal("fetch", fetchMock)
    const interaction = userEvent.setup()
    renderWithProviders(<ProfilePage />)

    expect(screen.getByRole("heading", { name: "Profile and security" })).toBeInTheDocument()
    expect(screen.getByText("user@example.com")).toBeInTheDocument()

    const name = screen.getByLabelText("Full name")
    await interaction.clear(name)
    await interaction.type(name, "Updated Name")
    await interaction.click(screen.getByRole("button", { name: "Save changes" }))

    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/api/me"), expect.objectContaining({ method: "PATCH" }))
    expect(updateAuthenticatedUser).toHaveBeenCalledWith(updated)
  })

  it("renders profile management in Arabic with RTL enabled", async () => {
    localStorage.setItem("competition-hub-locale", "ar")
    renderWithProviders(<I18nProvider><ProfilePage /></I18nProvider>)

    expect(screen.getByRole("heading", { name: "الملف الشخصي والأمان" })).toBeInTheDocument()
    expect(screen.getByLabelText("الاسم الكامل")).toBeInTheDocument()
    expect(screen.getByLabelText("كلمة المرور الحالية")).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute("dir", "rtl")
  })
})
