import { z } from "zod"

const positiveInteger = (label: string) => z.string().trim().regex(/^\d+$/, `${label} must be a whole number.`).refine((value) => Number(value) > 0, `${label} must be greater than zero.`)
const nonNegativeInteger = (label: string) => z.string().trim().regex(/^\d+$/, `${label} must be a whole number.`)

export const sportsConfigSchema = z.object({
  sportCode: z.enum(["FOOTBALL", "BASKETBALL", "VOLLEYBALL", "HANDBALL", "TENNIS"]),
  format: z.enum(["ROUND_ROBIN", "DOUBLE_ROUND_ROBIN", "KNOCKOUT", "GROUP_STAGE_AND_KNOCKOUT"]),
  matchDurationMinutes: positiveInteger("Match duration"),
  minimumRestMinutes: nonNegativeInteger("Minimum rest"),
  winPoints: nonNegativeInteger("Win points"),
  drawPoints: nonNegativeInteger("Draw points"),
  lossPoints: nonNegativeInteger("Loss points"),
})

export const matchScoreSchema = z.object({
  homeScore: nonNegativeInteger("Home score"),
  awayScore: nonNegativeInteger("Away score"),
})
