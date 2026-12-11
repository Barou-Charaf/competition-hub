import type { CombatDrawResolution, CombatScoringSystem, SportCode } from "@/features/sports/types/sports"

export interface SportPreset {
  label: string
  format: "ROUND_ROBIN" | "KNOCKOUT"
  matchDurationMinutes: string
  minimumRestMinutes: string
  winPoints: string
  drawPoints: string
  lossPoints: string
  rulesetName: string
  scoringSystem: CombatScoringSystem
  drawResolution: CombatDrawResolution
  rounds: string
  roundDurationSeconds: string
  breakDurationSeconds: string
  weighInRequired: boolean
  protectiveEquipmentRequired: boolean
  weightDivisions: string
}

const standard = {
  format: "ROUND_ROBIN" as const,
  winPoints: "3",
  drawPoints: "1",
  lossPoints: "0",
  rulesetName: "Custom competition rules",
  scoringSystem: "POINTS" as CombatScoringSystem,
  drawResolution: "JUDGES_DECISION" as CombatDrawResolution,
  rounds: "3",
  roundDurationSeconds: "120",
  breakDurationSeconds: "60",
  weighInRequired: false,
  protectiveEquipmentRequired: false,
  weightDivisions: "Light, Middle, Heavy",
}

const combat = {
  ...standard,
  format: "KNOCKOUT" as const,
  minimumRestMinutes: "60",
  matchDurationMinutes: "8",
  weighInRequired: true,
  protectiveEquipmentRequired: true,
}

export const sportPresets: Record<SportCode, SportPreset> = {
  FOOTBALL: { ...standard, label: "Football", matchDurationMinutes: "90", minimumRestMinutes: "60" },
  BASKETBALL: { ...standard, label: "Basketball", matchDurationMinutes: "60", minimumRestMinutes: "45" },
  VOLLEYBALL: { ...standard, label: "Volleyball", matchDurationMinutes: "90", minimumRestMinutes: "60" },
  HANDBALL: { ...standard, label: "Handball", matchDurationMinutes: "60", minimumRestMinutes: "60" },
  TENNIS: { ...standard, label: "Tennis", format: "KNOCKOUT", matchDurationMinutes: "120", minimumRestMinutes: "90" },
  ARM_WRESTLING: { ...combat, label: "Arm wrestling", rulesetName: "Custom arm wrestling rules", scoringSystem: "POINTS", rounds: "1", roundDurationSeconds: "60", breakDurationSeconds: "0", matchDurationMinutes: "3", minimumRestMinutes: "15", protectiveEquipmentRequired: false },
  TAEKWONDO: { ...combat, label: "Taekwondo", rulesetName: "World Taekwondo Kyorugi", scoringSystem: "POINTS", drawResolution: "GOLDEN_SCORE", matchDurationMinutes: "10", weightDivisions: "Fly, Feather, Light, Welter, Middle, Heavy" },
  BOXING: { ...combat, label: "Boxing", rulesetName: "Boxing competition rules", scoringSystem: "TEN_POINT_MUST", weightDivisions: "Flyweight, Bantamweight, Featherweight, Lightweight, Welterweight, Middleweight, Light heavyweight, Heavyweight" },
  KICKBOXING: { ...combat, label: "Kickboxing", rulesetName: "Kickboxing competition rules", scoringSystem: "TEN_POINT_MUST", weightDivisions: "Featherweight, Lightweight, Welterweight, Middleweight, Light heavyweight, Heavyweight" },
  JUJUTSU: { ...combat, label: "Jujutsu", rulesetName: "Jujutsu competition rules", scoringSystem: "SUBMISSION_POINTS", rounds: "1", roundDurationSeconds: "300", breakDurationSeconds: "0", matchDurationMinutes: "5", protectiveEquipmentRequired: false },
  BRAZILIAN_JIU_JITSU: { ...combat, label: "Brazilian Jiu-Jitsu", rulesetName: "Brazilian Jiu-Jitsu competition rules", scoringSystem: "SUBMISSION_POINTS", rounds: "1", roundDurationSeconds: "300", breakDurationSeconds: "0", matchDurationMinutes: "5", protectiveEquipmentRequired: false },
  KARATE: { ...combat, label: "Karate", rulesetName: "Karate competition rules", scoringSystem: "POINTS", rounds: "1", roundDurationSeconds: "180", breakDurationSeconds: "0", matchDurationMinutes: "3" },
  JUDO: { ...combat, label: "Judo", rulesetName: "Judo competition rules", scoringSystem: "IPPON_WAZA_ARI", drawResolution: "GOLDEN_SCORE", rounds: "1", roundDurationSeconds: "240", breakDurationSeconds: "0", matchDurationMinutes: "4", protectiveEquipmentRequired: false },
  MUAY_THAI: { ...combat, label: "Muay Thai", rulesetName: "Muay Thai competition rules", scoringSystem: "TEN_POINT_MUST", weightDivisions: "Flyweight, Bantamweight, Featherweight, Lightweight, Welterweight, Middleweight, Heavyweight" },
  WRESTLING: { ...combat, label: "Wrestling", rulesetName: "Wrestling competition rules", scoringSystem: "ROUND_POINTS", rounds: "2", roundDurationSeconds: "180", breakDurationSeconds: "30", matchDurationMinutes: "7", protectiveEquipmentRequired: false },
  MMA: { ...combat, label: "Mixed Martial Arts", rulesetName: "Mixed martial arts competition rules", scoringSystem: "HYBRID", roundDurationSeconds: "300", matchDurationMinutes: "17", weightDivisions: "Flyweight, Bantamweight, Featherweight, Lightweight, Welterweight, Middleweight, Light heavyweight, Heavyweight" },
  SAMBO: { ...combat, label: "Sambo", rulesetName: "Sambo competition rules", scoringSystem: "SUBMISSION_POINTS", rounds: "1", roundDurationSeconds: "300", breakDurationSeconds: "0", matchDurationMinutes: "5" },
  WUSHU_SANSHOU: { ...combat, label: "Wushu Sanda", rulesetName: "Wushu Sanda competition rules", scoringSystem: "ROUND_POINTS" },
}

export const sports = (Object.entries(sportPresets) as [SportCode, SportPreset][]).map(([code, preset]) => ({ code, label: preset.label }))

export function recommendedResourceType(code: SportCode) {
  if (code === "ARM_WRESTLING") return "ARM_WRESTLING_TABLE"
  if (code === "FOOTBALL") return "FIELD"
  if (["BASKETBALL", "VOLLEYBALL", "HANDBALL", "TENNIS"].includes(code)) return "COURT"
  if (["BOXING", "KICKBOXING", "MUAY_THAI"].includes(code)) return "RING"
  if (code === "MMA") return "CAGE"
  if (code === "WUSHU_SANSHOU") return "LEITAI"
  return "MAT"
}
