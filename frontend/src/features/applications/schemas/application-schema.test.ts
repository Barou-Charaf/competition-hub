import { applicationSchema } from "@/features/applications/schemas/application-schema"

describe("organization application validation", () => {
  it("matches required backend fields and website rules", () => {
    const result = applicationSchema.safeParse({ organizationType: "SPORTS_CLUB", proposedName: "Atlas Club", description: "", registrationNumber: "", officialEmail: "invalid", phone: "", address: "", city: "", website: "atlas.example" })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.flatten().fieldErrors).toMatchObject({ description: expect.any(Array), officialEmail: expect.any(Array), phone: expect.any(Array), address: expect.any(Array), city: expect.any(Array), website: expect.any(Array) })
  })
})
