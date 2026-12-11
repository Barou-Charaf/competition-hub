import { z } from "zod"

const positiveInteger = (label: string) => z.string().trim().regex(/^\d+$/, `${label} must be a whole number.`).refine((value) => Number(value) > 0, `${label} must be greater than zero.`)
const nonNegativeInteger = (label: string) => z.string().trim().regex(/^\d+$/, `${label} must be a whole number.`)
export const combatSportCodes = ["TAEKWONDO", "BOXING", "KICKBOXING", "JUJUTSU", "BRAZILIAN_JIU_JITSU", "KARATE", "JUDO", "MUAY_THAI", "WRESTLING", "MMA", "SAMBO", "WUSHU_SANSHOU", "ARM_WRESTLING"] as const
const sportCodes = ["FOOTBALL", "BASKETBALL", "VOLLEYBALL", "HANDBALL", "TENNIS", ...combatSportCodes] as const

export const sportsConfigSchema = z.object({
  sportCode: z.enum(sportCodes),
  format: z.enum(["ROUND_ROBIN", "DOUBLE_ROUND_ROBIN", "KNOCKOUT", "GROUP_STAGE_AND_KNOCKOUT"]),
  matchDurationMinutes: positiveInteger("Match duration"),
  minimumRestMinutes: nonNegativeInteger("Minimum rest"),
  winPoints: nonNegativeInteger("Win points"),
  drawPoints: nonNegativeInteger("Draw points"),
  lossPoints: nonNegativeInteger("Loss points"),
  rulesetName: z.string().trim().max(120),
  scoringSystem: z.enum(["POINTS", "TEN_POINT_MUST", "ROUND_POINTS", "IPPON_WAZA_ARI", "SUBMISSION_POINTS", "KNOCKDOWN_POINTS", "HYBRID"]),
  drawResolution: z.enum(["ALLOW_DRAW", "JUDGES_DECISION", "EXTRA_ROUND", "GOLDEN_SCORE", "OVERTIME"]),
  rounds: positiveInteger("Rounds"),
  roundDurationSeconds: positiveInteger("Round duration"),
  breakDurationSeconds: nonNegativeInteger("Break duration"),
  weighInRequired: z.boolean(),
  protectiveEquipmentRequired: z.boolean(),
  weightDivisions: z.string().trim(),
}).superRefine((value, context) => {
  const isLeague = value.format === "ROUND_ROBIN" || value.format === "DOUBLE_ROUND_ROBIN"
  if (isLeague && !(Number(value.winPoints) > Number(value.drawPoints) && Number(value.drawPoints) >= Number(value.lossPoints))) {
    context.addIssue({ code: "custom", path: ["winPoints"], message: "Use win points > draw points >= loss points for round robin." })
  }
  if (!combatSportCodes.includes(value.sportCode as typeof combatSportCodes[number])) return
  if (!value.rulesetName) context.addIssue({ code: "custom", path: ["rulesetName"], message: "Ruleset name is required." })
  const divisions = value.weightDivisions.split(",").map((item) => item.trim()).filter(Boolean)
  if (divisions.length === 0) context.addIssue({ code: "custom", path: ["weightDivisions"], message: "Add at least one weight division." })
  if (divisions.length > 30 || divisions.some((item) => item.length > 60)) context.addIssue({ code: "custom", path: ["weightDivisions"], message: "Use at most 30 divisions of 60 characters each." })
  const seconds = Number(value.rounds) * Number(value.roundDurationSeconds) + Math.max(0, Number(value.rounds) - 1) * Number(value.breakDurationSeconds)
  if (Number(value.matchDurationMinutes) * 60 < seconds) context.addIssue({ code: "custom", path: ["matchDurationMinutes"], message: "Reserved duration must cover all rounds and breaks." })
  if (value.format === "KNOCKOUT" && value.drawResolution === "ALLOW_DRAW") context.addIssue({ code: "custom", path: ["drawResolution"], message: "Knockout matches require a tie-break procedure." })
})

export const matchScoreSchema = z.object({
  homeScore: nonNegativeInteger("Home score"),
  awayScore: nonNegativeInteger("Away score"),
  winnerParticipantId: z.string().optional(),
  decision: z.union([z.enum(["GOLDEN_POINT", "SUPERIORITY", "JUDGES_DECISION", "EXTRA_ROUND", "OVERTIME"]), z.literal("")]).optional(),
})
