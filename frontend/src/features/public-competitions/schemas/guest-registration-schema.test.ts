import { guestRegistrationSchema } from "@/features/public-competitions/schemas/guest-registration-schema"

describe("guest registration schema", () => {
  const valid = { contactName: "Guest Captain", email: "captain@example.com", type: "TEAM", displayName: "Open Team", teamSize: "4", website: "" }

  it("accepts a complete guest entry", () => {
    expect(guestRegistrationSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects malformed email, invalid team size, and the anti-bot field", () => {
    expect(guestRegistrationSchema.safeParse({ ...valid, email: "wrong" }).success).toBe(false)
    expect(guestRegistrationSchema.safeParse({ ...valid, teamSize: "0" }).success).toBe(false)
    expect(guestRegistrationSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false)
  })
})
