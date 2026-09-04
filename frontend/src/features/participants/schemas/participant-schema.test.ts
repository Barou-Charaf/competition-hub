import { participantMemberSchema, participantRegistrationSchema, participantRejectionSchema } from "@/features/participants/schemas/participant-schema"

describe("participant validation", () => {
  it("validates participant names and entry types", () => {
    expect(participantRegistrationSchema.safeParse({ type: "TEAM", displayName: "Atlas Team" }).success).toBe(true)
    expect(participantRegistrationSchema.safeParse({ type: "TEAM", displayName: " " }).success).toBe(false)
  })

  it("requires a real user UUID and a safe team role", () => {
    expect(participantMemberSchema.safeParse({ userId: "11111111-1111-1111-1111-111111111111", role: "PLAYER_1" }).success).toBe(true)
    expect(participantMemberSchema.safeParse({ userId: "not-an-id", role: "invalid role" }).success).toBe(false)
  })

  it("requires a bounded rejection reason", () => {
    expect(participantRejectionSchema.safeParse({ reason: "Eligibility could not be verified." }).success).toBe(true)
    expect(participantRejectionSchema.safeParse({ reason: "" }).success).toBe(false)
  })
})
