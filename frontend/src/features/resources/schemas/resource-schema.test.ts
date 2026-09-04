import { resourceAvailabilitySchema, resourceSchema, venueSchema } from "@/features/resources/schemas/resource-schema"

describe("resource schemas", () => {
  it("accepts valid venues and rejects out-of-range coordinates", () => {
    expect(venueSchema.safeParse({ name: "Arena", address: "Main Road", city: "Rabat", latitude: "34.02", longitude: "-6.83", description: "" }).success).toBe(true)
    expect(venueSchema.safeParse({ name: "Arena", address: "Main Road", city: "Rabat", latitude: "91", longitude: "-6.83", description: "" }).success).toBe(false)
  })

  it("requires a venue and positive whole-number resource capacity", () => {
    expect(resourceSchema.safeParse({ venueId: "22222222-2222-4222-8222-222222222222", name: "Court A", type: "COURT", capacity: "80" }).success).toBe(true)
    expect(resourceSchema.safeParse({ venueId: "", name: "Court A", type: "COURT", capacity: "0" }).success).toBe(false)
  })

  it("requires availability to end after it begins", () => {
    const valid = { startAt: "2026-09-02T10:00", endAt: "2026-09-02T12:00", type: "AVAILABLE", reason: "Training" }
    expect(resourceAvailabilitySchema.safeParse(valid).success).toBe(true)
    expect(resourceAvailabilitySchema.safeParse({ ...valid, endAt: "2026-09-02T09:00" }).success).toBe(false)
  })
})
