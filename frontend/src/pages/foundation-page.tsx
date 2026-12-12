import { ArrowRight, Building2, CalendarClock, Flag, ShieldCheck, Trophy, Users } from "lucide-react"
import { useAuth } from "@/features/auth/components/auth-provider"
import { Link } from "react-router-dom"
import { AnimatedContent } from "@/components/animations/animated-content"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/features/i18n/i18n-provider"
import { PhotoCredits } from "@/features/sports/components/photo-credits"
import { DiscoverySections } from "@/features/discovery/components/discovery-sections"
import "@/pages/foundation-page.css"

const sports = [
  { name: "landing.football", detail: "landing.footballDetail", image: "football-card.webp", alt: "landing.footballAlt" },
  { name: "landing.basketball", detail: "landing.basketballDetail", image: "basketball-court.webp", alt: "landing.basketballAlt" },
  { name: "landing.tennis", detail: "landing.tennisDetail", image: "tennis-court.webp", alt: "landing.tennisAlt" },
] as const

const capabilities = [
  { icon: Trophy, title: "landing.sports.title", description: "landing.sports.description" },
  { icon: CalendarClock, title: "landing.scheduling.title", description: "landing.scheduling.description" },
  { icon: Users, title: "landing.roles.title", description: "landing.roles.description" },
] as const

const workflow = [
  { icon: ShieldCheck, label: "landing.verify", detail: "landing.verifyDetail" },
  { icon: Building2, label: "landing.organize", detail: "landing.organizeDetail" },
  { icon: Flag, label: "landing.compete", detail: "landing.competeDetail" },
] as const

export function FoundationPage() {
  const { t, tr } = useI18n()
  const { status } = useAuth()
  const signedIn = status === "authenticated"

  return (
    <main className="sports-landing pt-16">
      <section className="sports-hero" aria-labelledby="hero-title">
        <img className="sports-hero-image" src="/images/sports/football-stadium.webp" alt="" fetchPriority="high" width="1600" height="1067" />
        <div className="sports-hero-shade" />
        <div className="sports-container sports-hero-content">
          <div className="sports-hero-copy">
            <p className="sports-eyebrow"><span className="sports-signal" />{t("landing.badge")}</p>
            <h1 id="hero-title">{t("landing.title.before")} <span>{t("landing.title.accent")}</span></h1>
            <p className="sports-hero-description">{t("landing.description")}</p>
            <div className="sports-actions">
              <Button asChild size="lg" className="sports-button"><Link to="/competitions">{t("landing.explore")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="sports-button-outline"><Link to={signedIn ? "/organizations" : "/register/organization"}>{signedIn ? tr("Open your organizations") : t("landing.host")}</Link></Button>
            </div>
          </div>
          <div className="sports-hero-note">
            <Trophy aria-hidden="true" className="size-6" />
            <div><p>{t("landing.heroNote")}</p><span>{t("landing.heroNoteDetail")}</span></div>
          </div>
        </div>
        <div className="sports-hero-bottom">
          <div className="sports-container sports-hero-bottom-inner">
            <span>{t("landing.forEveryone")}</span>
            <a href="#sports">{t("landing.discover")}<ArrowRight aria-hidden="true" className="size-4 rotate-90" /></a>
          </div>
        </div>
      </section>

      <section className="sports-container sports-section" id="sports" aria-labelledby="sports-title">
        <AnimatedContent className="sports-section-heading">
          <div><p className="sports-eyebrow text-primary">{t("landing.sportsEyebrow")}</p><h2 id="sports-title">{t("landing.sportsTitle")}</h2></div>
          <p className="sports-section-description">{t("landing.sportsIntro")}</p>
        </AnimatedContent>
        <div className="sports-photo-grid">
          {sports.map((sport, index) => (
            <AnimatedContent key={sport.name} delay={index * 0.08}>
              <figure className="sports-photo-card">
                <img src={`/images/sports/${sport.image}`} alt={t(sport.alt)} loading="lazy" decoding="async" width="900" height="600" />
                <figcaption>
                  <span className="sports-photo-number" aria-hidden="true">0{index + 1}</span>
                  <div><h3>{t(sport.name)}</h3><p>{t(sport.detail)}</p></div>
                </figcaption>
              </figure>
            </AnimatedContent>
          ))}
        </div>
        <div className="sports-catalog-link">
          <p>{t("landing.moreSports")}</p>
          <Link to="/competitions">{t("landing.explore")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link>
        </div>
      </section>

      <DiscoverySections />

      <section className="sports-operations" aria-labelledby="capabilities-title">
        <div className="sports-container sports-operations-grid">
          <AnimatedContent className="sports-operations-intro">
            <p className="sports-eyebrow text-primary">{t("landing.organizers")}</p>
            <h2 id="capabilities-title">{t("landing.capabilitiesTitle")}</h2>
            <p className="sports-section-description">{t("landing.capabilitiesDescription")}</p>
            <Link className="sports-text-link" to={signedIn ? "/organizations" : "/register/organization"}>{signedIn ? tr("Open your organizations") : t("landing.host")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link>
            <div className="sports-format-tags"><span><Flag aria-hidden="true" />{t("landing.knockout")}</span><span><Trophy aria-hidden="true" />{t("landing.roundRobin")}</span></div>
          </AnimatedContent>
          <div className="sports-capabilities">
            {capabilities.map(({ icon: Icon, title, description }, index) => (
              <AnimatedContent delay={index * 0.08} key={title}>
                <div className="sports-capability"><span className="sports-icon"><Icon aria-hidden="true" className="size-5" /></span><div><h3>{t(title)}</h3><p>{t(description)}</p></div><span className="sports-capability-number" aria-hidden="true">0{index + 1}</span></div>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      <section className="sports-container sports-section" aria-labelledby="workflow-title">
        <AnimatedContent className="sports-workflow-heading"><p className="sports-eyebrow text-primary">{t("landing.path")}</p><h2 id="workflow-title">{t("landing.workflowTitle")}</h2></AnimatedContent>
        <div className="sports-workflow">
          {workflow.map(({ icon: Icon, label, detail }, index) => (
            <AnimatedContent delay={index * 0.08} key={label}>
              <div className="sports-step"><div className="sports-step-top"><span>0{index + 1}</span><Icon aria-hidden="true" className="size-5" /></div><h3>{t(label)}</h3><p>{t(detail)}</p></div>
            </AnimatedContent>
          ))}
        </div>
        <AnimatedContent>
          <div className="sports-cta">
            <div className="sports-cta-mark" aria-hidden="true"><Trophy /></div>
            <div className="sports-cta-copy"><p className="sports-eyebrow">{t("landing.ready")}</p><h2>{t("landing.ctaTitle")}</h2><p>{t("landing.ctaDescription")}</p></div>
            <div className="sports-cta-actions">{status === "authenticated" ? <Button asChild size="lg" className="sports-button"><Link to="/dashboard">{tr("Access workspace")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></Button> : status === "anonymous" ? <><Button asChild size="lg" className="sports-button"><Link to="/register">{t("landing.createAccount")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></Button><Link className="sports-sign-in" to="/login">{t("nav.signIn")}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></Link></> : null}</div>
          </div>
        </AnimatedContent>
      </section>
      <div className="sports-container pb-8"><PhotoCredits /></div>
      <footer className="sports-footer"><div className="sports-container"><span className="sports-footer-mark"><Trophy aria-hidden="true" className="size-4" />Competition Hub</span><p>{t("landing.footer")}</p></div></footer>
    </main>
  )
}
