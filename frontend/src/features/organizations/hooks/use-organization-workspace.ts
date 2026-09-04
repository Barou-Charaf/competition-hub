import { useOutletContext } from "react-router-dom"
import type { OrganizationWorkspace } from "@/features/organizations/types/organization"

export function useOrganizationWorkspace() {
  return useOutletContext<OrganizationWorkspace>()
}
