import { EnumText, T } from "@/features/i18n/translated-text"
import * as DropdownMenu from "@radix-ui/react-dropdown-menu"
import { Building2, Check, ChevronsUpDown, Plus } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { useLocation, useNavigate } from "react-router-dom"
import { listMyOrganizations } from "@/features/organizations/api/organizations-api"

export function OrganizationSwitcher() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const organizations = useQuery({ queryKey: ["organizations", "mine", { size: 100 }], queryFn: () => listMyOrganizations(100) })
  const currentId = pathname.match(/^\/organizations\/([^/]+)/)?.[1]
  const current = organizations.data?.content.find((item) => item.organization.id === currentId)

  if (!organizations.isPending && !organizations.data?.content.length) return null

  return <DropdownMenu.Root>
    <DropdownMenu.Trigger asChild>
      <button type="button" className="ms-2 flex min-w-0 max-w-64 items-center gap-2 rounded-md border bg-card/60 px-3 py-2 text-start text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
        <Building2 className="size-4 shrink-0 text-primary" />
        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{current?.organization.name ?? <T>Choose organization</T>}</span>{current && <span className="block truncate text-[0.6875rem] capitalize text-muted-foreground"><EnumText stripPrefix="ORGANIZATION_" value={current.membership.role} /></span>}</span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal><DropdownMenu.Content align="start" className="z-50 min-w-72 rounded-md border bg-popover p-1 text-popover-foreground shadow-lg">
      <DropdownMenu.Label className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><T>Organization workspaces</T></DropdownMenu.Label>
      {organizations.data?.content.map((workspace) => <DropdownMenu.Item key={workspace.organization.id} onSelect={() => navigate(`/organizations/${workspace.organization.id}`)} className="flex cursor-default items-center gap-3 rounded-sm px-2 py-2.5 text-sm outline-none focus:bg-accent">
        <span className="grid size-8 place-items-center rounded-md bg-primary/10 text-primary"><Building2 className="size-4" /></span>
        <span className="min-w-0 flex-1"><span className="block truncate font-medium">{workspace.organization.name}</span><span className="block text-xs capitalize text-muted-foreground"><EnumText stripPrefix="ORGANIZATION_" value={workspace.membership.role} /></span></span>
        {workspace.organization.id === currentId && <Check className="size-4 text-primary" />}
      </DropdownMenu.Item>)}
      <DropdownMenu.Separator className="my-1 h-px bg-border" />
      <DropdownMenu.Item onSelect={() => navigate("/organizations")} className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent"><Building2 className="size-4" /><T>Manage workspaces</T></DropdownMenu.Item>
      <DropdownMenu.Item onSelect={() => navigate("/applications/new")} className="flex cursor-default items-center gap-2 rounded-sm px-2 py-2 text-sm outline-none focus:bg-accent"><Plus className="size-4" /><T>Apply for organization</T></DropdownMenu.Item>
    </DropdownMenu.Content></DropdownMenu.Portal>
  </DropdownMenu.Root>
}
