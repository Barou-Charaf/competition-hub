import { recommendedResourceType, sportPresets } from "@/features/sports/lib/sport-presets"

describe("sport presets", () => {
  it("provides practical defaults for team, racket, and combat sports", () => {
    expect(sportPresets.FOOTBALL).toMatchObject({ format: "ROUND_ROBIN", matchDurationMinutes: "90", minimumRestMinutes: "60" })
    expect(sportPresets.TENNIS).toMatchObject({ format: "KNOCKOUT", matchDurationMinutes: "120" })
    expect(sportPresets.BOXING.scoringSystem).toBe("TEN_POINT_MUST")
    expect(sportPresets.TAEKWONDO).toMatchObject({ format: "KNOCKOUT", matchDurationMinutes: "10", drawResolution: "GOLDEN_SCORE" })
  })

  it("matches the resource types stored by the backend sport catalog", () => {
    expect(recommendedResourceType("FOOTBALL")).toBe("FIELD")
    expect(recommendedResourceType("BASKETBALL")).toBe("COURT")
    expect(recommendedResourceType("TAEKWONDO")).toBe("MAT")
    expect(recommendedResourceType("BOXING")).toBe("RING")
    expect(recommendedResourceType("ARM_WRESTLING")).toBe("ARM_WRESTLING_TABLE")
    expect(sportPresets.ARM_WRESTLING.protectiveEquipmentRequired).toBe(false)
    expect(recommendedResourceType("MMA")).toBe("CAGE")
    expect(recommendedResourceType("WUSHU_SANSHOU")).toBe("LEITAI")
  })
})
