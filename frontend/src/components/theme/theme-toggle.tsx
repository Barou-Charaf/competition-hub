import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { Check, Laptop, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme, type Theme } from "@/components/theme/theme-provider"
import { cn } from "@/lib/utils"
import { useI18n } from "@/features/i18n/i18n-provider"

const options: { value: Theme; label: string; icon: typeof Moon }[] = [
  { value: "dark", label: "Dark", icon: Moon },
  { value: "light", label: "Light", icon: Sun },
  { value: "system", label: "System", icon: Laptop },
]

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const ActiveIcon = resolvedTheme === "dark" ? Moon : Sun
  const { tr } = useI18n()
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button aria-label={tr("Change color theme")} size="icon" variant="ghost">
          <ActiveIcon aria-hidden="true" className="size-4" />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" className="z-50 min-w-36 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
          {options.map(({ value, label, icon: Icon }) => (
            <DropdownMenu.Item key={value} onSelect={() => setTheme(value)}
              className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent">
              <Icon aria-hidden="true" className="size-4" />
              <span>{tr(label)}</span>
              <Check aria-hidden="true" className={cn("ms-auto size-4", theme !== value && "opacity-0")} />
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
