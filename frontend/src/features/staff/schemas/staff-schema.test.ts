import { staffAssignmentSchema, staffAvailabilitySchema } from "@/features/staff/schemas/staff-schema"

describe("staff validation", () => {
  it("requires an existing-user UUID and supported role", () => {
    expect(staffAssignmentSchema.safeParse({ userId: "11111111-1111-1111-1111-111111111111", role: "REFEREE" }).success).toBe(true)
    expect(staffAssignmentSchema.safeParse({ userId: "bad-id", role: "COACH" }).success).toBe(false)
  })

  it("rejects reversed availability ranges", () => {
    expect(staffAvailabilitySchema.safeParse({ startAt: "2026-10-10T09:00", endAt: "2026-10-10T17:00", type: "AVAILABLE" }).success).toBe(true)
    const invalid = staffAvailabilitySchema.safeParse({ startAt: "2026-10-10T17:00", endAt: "2026-10-10T09:00", type: "AVAILABLE" })
    expect(invalid.success).toBe(false)
  })
})
