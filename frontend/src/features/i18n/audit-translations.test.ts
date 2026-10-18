import { featurePhrasesAr } from "@/features/i18n/feature-phrases-ar"
import { featurePhrasesFr } from "@/features/i18n/feature-phrases-fr"

const auditLabels = [
  "Organization Approved",
  "Organization Application Rejected",
  "Organization Profile Updated",
  "Organization Logo Replaced",
  "Organization Invitation Created",
  "Organization Invitation Revoked",
  "Organization Invitation Accepted",
  "Organization Suspended",
  "Organization Reactivated",
  "Membership Role Changed",
  "Membership Removed",
  "Venue Created",
  "Resource Created",
  "Resource Status Changed",
  "Competition Created",
  "Participant Approved",
  "Participant Rejected",
  "Schedule Generated",
  "Schedule Published",
  "Schedule Disruption Recorded",
  "Sport Fixtures Generated",
  "Match Finished",
]

describe("audit translations", () => {
  it.each(auditLabels)("translates %s in Arabic and French", (label) => {
    expect(featurePhrasesAr[label]).toBeTruthy()
    expect(featurePhrasesFr[label]).toBeTruthy()
    expect(featurePhrasesAr[label]).not.toBe(label)
    expect(featurePhrasesFr[label]).not.toBe(label)
  })
})
