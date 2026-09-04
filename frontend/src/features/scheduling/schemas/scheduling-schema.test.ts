import { constraintSchema, disruptionSchema } from "@/features/scheduling/schemas/scheduling-schema"

describe("scheduling schemas", () => {
  it("accepts executable rest constraints", () => {
    expect(constraintSchema.safeParse({ minutes: "60", weight: "10", hard: true, enabled: true }).success).toBe(true)
    expect(constraintSchema.safeParse({ minutes: "-1", weight: "0", hard: true, enabled: true }).success).toBe(false)
  })

  it("requires a target and an increasing disruption range", () => {
    const valid = { targetKind: "RESOURCE", affectedId: "17d2ca9c-05cc-45c3-bd8a-a4784294807d", startAt: "2026-09-02T10:00", endAt: "2026-09-02T11:00", reason: "Maintenance" }
    expect(disruptionSchema.safeParse(valid).success).toBe(true)
    expect(disruptionSchema.safeParse({ ...valid, endAt: "2026-09-02T09:00" }).success).toBe(false)
    expect(disruptionSchema.safeParse({ ...valid, affectedId: "" }).success).toBe(false)
  })
})
