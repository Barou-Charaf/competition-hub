import { matchScoreSchema, sportsConfigSchema } from "@/features/sports/schemas/sports-schema"

describe("sports schemas", () => {
  const config = { sportCode: "FOOTBALL", format: "ROUND_ROBIN", matchDurationMinutes: "90", minimumRestMinutes: "60", winPoints: "3", drawPoints: "1", lossPoints: "0" }

  it("accepts complete non-negative sports rules", () => {
    expect(sportsConfigSchema.safeParse(config).success).toBe(true)
  })

  it("rejects zero duration and negative points", () => {
    expect(sportsConfigSchema.safeParse({ ...config, matchDurationMinutes: "0" }).success).toBe(false)
    expect(sportsConfigSchema.safeParse({ ...config, lossPoints: "-1" }).success).toBe(false)
  })

  it("accepts zero scores and rejects negative scores", () => {
    expect(matchScoreSchema.safeParse({ homeScore: "0", awayScore: "0" }).success).toBe(true)
    expect(matchScoreSchema.safeParse({ homeScore: "-1", awayScore: "0" }).success).toBe(false)
  })
})
