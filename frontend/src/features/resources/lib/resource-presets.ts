export interface ResourcePreset {
  type: string
  label: string
  description: string
  exampleName: string
  sports: string[]
}

export const resourcePresets: ResourcePreset[] = [
  { type: "ARM_WRESTLING_TABLE", label: "Arm wrestling table", description: "A dedicated competition table for one arm wrestling match at a time.", exampleName: "Arm Wrestling Table A", sports: ["Arm wrestling"] },
  { type: "FIELD", label: "Playing field", description: "An outdoor or indoor marked playing surface.", exampleName: "Main Field", sports: ["Football"] },
  { type: "COURT", label: "Court", description: "A court that can be booked independently.", exampleName: "Court A", sports: ["Basketball", "Volleyball", "Handball", "Tennis"] },
  { type: "MAT", label: "Competition mat", description: "One independent combat area. Create one resource for each mat that can host a bout at the same time.", exampleName: "Competition Mat", sports: ["Taekwondo", "Jujutsu", "Brazilian Jiu-Jitsu", "Karate", "Judo", "Wrestling", "Sambo"] },
  { type: "RING", label: "Boxing ring", description: "One roped ring that can host one bout at a time.", exampleName: "Competition Ring", sports: ["Boxing", "Kickboxing", "Muay Thai"] },
  { type: "CAGE", label: "Combat cage", description: "One enclosed combat area that can host one bout at a time.", exampleName: "Competition Cage", sports: ["Mixed Martial Arts"] },
  { type: "LEITAI", label: "Leitai platform", description: "A raised competition platform used for Wushu Sanda bouts.", exampleName: "Leitai Platform", sports: ["Wushu Sanda"] },
]

export function resourcePreset(type: string) {
  return resourcePresets.find((preset) => preset.type === type.toUpperCase())
}
