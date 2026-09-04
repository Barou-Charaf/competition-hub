import { z } from "zod"

const optionalCoordinate = (minimum: number, maximum: number, label: string) => z.string().trim().refine((value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= minimum && Number(value) <= maximum), `${label} must be between ${minimum} and ${maximum}.`)

export const venueSchema = z.object({
  name: z.string().trim().min(1, "Venue name is required.").max(180),
  address: z.string().trim().min(1, "Address is required.").max(300),
  city: z.string().trim().min(1, "City is required.").max(120),
  latitude: optionalCoordinate(-90, 90, "Latitude"),
  longitude: optionalCoordinate(-180, 180, "Longitude"),
  description: z.string().trim().max(2000),
})

export const resourceSchema = z.object({
  venueId: z.string().uuid("Select a venue."),
  name: z.string().trim().min(1, "Resource name is required.").max(180),
  type: z.string().trim().min(1, "Resource type is required.").max(60).regex(/^[A-Za-z][A-Za-z0-9 _-]*$/, "Use a simple resource type."),
  capacity: z.string().trim().refine((value) => value === "" || (/^\d+$/.test(value) && Number(value) > 0), "Capacity must be a positive whole number."),
})

export const resourceAvailabilitySchema = z.object({
  startAt: z.string().min(1, "Start time is required."),
  endAt: z.string().min(1, "End time is required."),
  type: z.enum(["AVAILABLE", "UNAVAILABLE"]),
  reason: z.string().trim().max(500),
}).superRefine((value, context) => {
  if (value.startAt && value.endAt && new Date(value.endAt) <= new Date(value.startAt)) context.addIssue({ code: "custom", path: ["endAt"], message: "End time must be after the start time." })
})
