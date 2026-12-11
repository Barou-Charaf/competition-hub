const root = "/images/sports/"

const images: Record<string, { file: string; position?: string }> = {
  FOOTBALL: { file: "football-card.webp" },
  SOCCER: { file: "football-card.webp" },
  BASKETBALL: { file: "basketball-court.webp" },
  TENNIS: { file: "tennis-court.webp" },
  VOLLEYBALL: { file: "volleyball.webp" },
  HANDBALL: { file: "handball.webp" },
  TAEKWONDO: { file: "taekwondo.webp", position: "center 35%" },
  KARATE: { file: "karate.webp", position: "center 35%" },
  ARM_WRESTLING: { file: "arm-wrestling.webp" },
  BOXING: { file: "boxing.webp" },
  KICKBOXING: { file: "kickboxing.webp" },
  JUDO: { file: "judo.webp" },
  JUJUTSU: { file: "jujutsu.webp", position: "center 30%" },
  BRAZILIAN_JIU_JITSU: { file: "brazilian-jiu-jitsu.webp" },
  WRESTLING: { file: "wrestling.webp" },
  MMA: { file: "mma.webp" },
  FIGHTING: { file: "mma.webp" },
  WUSHU_SANSHOU: { file: "wushu-sanshou.webp" },
  MIXED_MARTIAL_ARTS: { file: "mma.webp" },
  SAMBO: { file: "sambo.webp" },
  MUAY_THAI: { file: "muay-thai.webp" },
}

export function sportImage(sport?: string | null) {
  const key = sport?.trim().toUpperCase().replace(/[ -]+/g, "_") ?? ""
  const image = images[key]
  return image ? { src: root + image.file, position: image.position ?? "center" } : null
}

export const featuredCombatSports = ["TAEKWONDO", "KARATE", "ARM_WRESTLING", "BOXING", "KICKBOXING", "MUAY_THAI"] as const
