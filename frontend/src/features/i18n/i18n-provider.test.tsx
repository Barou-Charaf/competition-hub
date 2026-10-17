import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it } from "vitest"
import { I18nProvider, useI18n } from "@/features/i18n/i18n-provider"
import { LanguageSwitcher } from "@/features/i18n/language-switcher"
import { EnumText } from "@/features/i18n/translated-text"

function Probe() {
  const { formatDate, t, tr } = useI18n()
  return <><LanguageSwitcher /><p>{t("public.title")}</p><span>{tr("Find member")}</span><span>{tr("Stage name")}</span><span><EnumText value="SPORT_MATCH" /></span><output>{formatDate("2026-09-15T00:00:00Z")}</output></>
}

afterEach(() => {
  localStorage.removeItem("competition-hub-locale")
  document.documentElement.lang = "en"
  document.documentElement.dir = "ltr"
})

describe("I18nProvider", () => {
  it("switches to Arabic, persists the choice, and enables RTL", async () => {
    const user = userEvent.setup()
    render(<I18nProvider><Probe /></I18nProvider>)

    await user.selectOptions(screen.getByRole("combobox", { name: "Language" }), "ar")

    expect(screen.getByText("اعثر على تحديك القادم.")).toBeInTheDocument()
    expect(screen.getByText("البحث عن عضو")).toBeInTheDocument()
    expect(screen.getByText("اسم المرحلة")).toBeInTheDocument()
    expect(screen.getByText("مباراة رياضية")).toBeInTheDocument()
    await waitFor(() => expect(document.documentElement).toHaveAttribute("dir", "rtl"))
    expect(document.documentElement).toHaveAttribute("lang", "ar")
    expect(localStorage.getItem("competition-hub-locale")).toBe("ar")
  })

  it("restores a saved French choice", () => {
    localStorage.setItem("competition-hub-locale", "fr")
    render(<I18nProvider><Probe /></I18nProvider>)
    expect(screen.getByText("Trouvez votre prochain défi.")).toBeInTheDocument()
    expect(screen.getByText("Rechercher un membre")).toBeInTheDocument()
    expect(screen.getByText("Nom de l’étape")).toBeInTheDocument()
    expect(screen.getByText("Match sportif")).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute("dir", "ltr")
  })
})
