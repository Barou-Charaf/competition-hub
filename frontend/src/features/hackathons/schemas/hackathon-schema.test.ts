import { criterionSchema, evaluationSchema, hackathonConfigSchema, projectSchema } from "@/features/hackathons/schemas/hackathon-schema"

describe("hackathon schemas", () => {
  const config = { minTeamSize: "2", maxTeamSize: "5", projectSubmissionDeadline: "2026-10-01T12:00", pitchDurationMinutes: "10", judgingMode: "PANEL", mentorsEnabled: true }

  it("requires a coherent team-size range", () => {
    expect(hackathonConfigSchema.safeParse(config).success).toBe(true)
    expect(hackathonConfigSchema.safeParse({ ...config, maxTeamSize: "1" }).success).toBe(false)
  })

  it("validates project URLs without requiring them", () => {
    expect(projectSchema.safeParse({ title: "Project", description: "A useful project description", repositoryUrl: "", demoUrl: "" }).success).toBe(true)
    expect(projectSchema.safeParse({ title: "Project", description: "A useful project description", repositoryUrl: "not-a-url", demoUrl: "" }).success).toBe(false)
  })

  it("accepts valid criteria and non-negative evaluations", () => {
    expect(criterionSchema.safeParse({ name: "Impact", description: "Expected impact", weight: "40", maxScore: "10" }).success).toBe(true)
    expect(evaluationSchema.safeParse({ criterionId: "criterion-1", score: "0", comment: "" }).success).toBe(true)
    expect(evaluationSchema.safeParse({ criterionId: "criterion-1", score: "-1", comment: "" }).success).toBe(false)
  })
})
