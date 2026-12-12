import { fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ProfilePhotoEditor } from "@/features/profile/components/profile-photo-editor"
import { ProfileAvatar } from "@/features/profile/components/profile-avatar"
import { getProfilePhoto, uploadProfilePhoto, removeProfilePhoto } from "@/features/profile/api/profile-api"
import { renderWithProviders } from "@/test/render"

const updateAuthenticatedUser = vi.fn()
const user = { id: "user-1", name: "Test Athlete", email: "athlete@example.com", emailVerified: true, enabled: true, platformRoles: [], createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-12-12T12:00:00Z", hasProfilePhoto: true }
vi.mock("@/features/auth/components/auth-provider", () => ({ useAuth: () => ({ user, updateAuthenticatedUser }) }))
vi.mock("@/features/profile/api/profile-api", () => ({ getProfilePhoto: vi.fn(), uploadProfilePhoto: vi.fn(), removeProfilePhoto: vi.fn() }))
beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:profile-photo")
  URL.revokeObjectURL = vi.fn()
  vi.mocked(getProfilePhoto).mockResolvedValue(new Blob(["photo"], { type: "image/png" }))
  updateAuthenticatedUser.mockClear()
})

it("uploads a replacement and updates the shared account", async () => {
  const updated = { ...user, updatedAt: "2026-12-12T13:00:00Z" }
  vi.mocked(uploadProfilePhoto).mockResolvedValue(updated)
  const interaction = userEvent.setup()
  renderWithProviders(<ProfilePhotoEditor />)
  const file = new File(["photo"], "photo.png", { type: "image/png" })
  await interaction.upload(screen.getByLabelText("Choose profile photo"), file)
  await interaction.click(screen.getByRole("button", { name: "Save photo" }))
  await waitFor(() => expect(uploadProfilePhoto).toHaveBeenCalledWith(file))
  await waitFor(() => expect(updateAuthenticatedUser).toHaveBeenCalledWith(updated))
  expect(screen.getByLabelText("Choose profile photo")).toHaveValue("")
})
it("removes the photo and updates the account", async () => {
  const updated = { ...user, hasProfilePhoto: false }
  vi.mocked(removeProfilePhoto).mockResolvedValue(updated)
  const interaction = userEvent.setup()
  renderWithProviders(<ProfilePhotoEditor />)
  await interaction.click(screen.getByRole("button", { name: "Remove photo" }))
  await waitFor(() => expect(updateAuthenticatedUser).toHaveBeenCalledWith(updated))
})
it("rejects oversized files before uploading", () => {
  renderWithProviders(<ProfilePhotoEditor />)
  fireEvent.change(screen.getByLabelText("Choose profile photo"), { target: { files: [new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.png", { type: "image/png" })] } })
  expect(screen.getByRole("alert")).toHaveTextContent("up to 5 MB")
  expect(screen.getByRole("button", { name: "Save photo" })).toBeDisabled()
})
it("falls back to initials for a broken photo and releases the blob URL", async () => {
  renderWithProviders(<ProfileAvatar user={user} />)
  const image = await screen.findByRole("img", { name: "Test Athlete" })
  fireEvent.error(image)
  expect(screen.getByText("TA")).toBeInTheDocument()
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:profile-photo")
})
