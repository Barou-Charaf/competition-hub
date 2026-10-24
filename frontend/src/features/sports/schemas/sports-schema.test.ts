import { matchScoreSchema, sportsConfigSchema } from "@/features/sports/schemas/sports-schema"

describe("sports schemas", () => {
  const config = { sportCode: "FOOTBALL", format: "ROUND_ROBIN", matchDurationMinutes: "90", minimumRestMinutes: "60", winPoints: "3", drawPoints: "1", lossPoints: "0", rulesetName: "", scoringSystem: "POINTS", drawResolution: "JUDGES_DECISION", rounds: "3", roundDurationSeconds: "120", breakDurationSeconds: "60", weighInRequired: false, protectiveEquipmentRequired: false, weightDivisions: "" }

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

  it("requires complete combat rules and accepts a valid boxing configuration", () => {
    expect(sportsConfigSchema.safeParse({ ...config, sportCode: "BOXING", format: "KNOCKOUT", matchDurationMinutes: "8", rulesetName: "Club boxing rules", scoringSystem: "TEN_POINT_MUST", weightDivisions: "Lightweight, Welterweight" }).success).toBe(true)
    expect(sportsConfigSchema.safeParse({ ...config, sportCode: "JUDO", rulesetName: "", weightDivisions: "" }).success).toBe(false)
  })

  it("requires sensible league points and a knockout tie-break procedure", () => {
    expect(sportsConfigSchema.safeParse({ ...config, winPoints: "1", drawPoints: "3" }).success).toBe(false)
    expect(sportsConfigSchema.safeParse({ ...config, sportCode: "TAEKWONDO", format: "KNOCKOUT", matchDurationMinutes: "10", rulesetName: "World Taekwondo Kyorugi", drawResolution: "ALLOW_DRAW", weightDivisions: "Fly" }).success).toBe(false)
  })
})
