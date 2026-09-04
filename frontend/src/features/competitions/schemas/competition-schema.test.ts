import { competitionSchema } from "@/features/competitions/schemas/competition-schema"

const valid = { name: "Atlas Cup", description: "Regional tournament", type: "SPORT", startDate: "2026-10-10", endDate: "2026-10-12", registrationStart: "2026-09-01T09:00", registrationEnd: "2026-10-01T18:00", maxParticipants: 16, visibility: "PRIVATE" }

describe("competition validation", () => {
  it("accepts a valid competition draft", () => {
    expect(competitionSchema.safeParse(valid).success).toBe(true)
  })

  it("rejects reversed competition and registration ranges", () => {
    const result = competitionSchema.safeParse({ ...valid, endDate: "2026-10-01", registrationEnd: "2026-08-01T18:00" })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toEqual(expect.arrayContaining(["endDate", "registrationEnd"]))
  })
})
