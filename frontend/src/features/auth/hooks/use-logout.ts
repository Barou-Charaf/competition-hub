import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { logout } from "@/features/auth/api/auth-api"
import { useAuth } from "@/features/auth/components/auth-provider"

export function useLogout() {
  const navigate = useNavigate()
  const { clearSession } = useAuth()
  return useMutation({
    mutationFn: logout,
    onSettled(_data, error) {
      clearSession()
      navigate("/login", { replace: true })
      if (error) toast.error("The server could not confirm logout, but this browser session was cleared.")
      else toast.success("Signed out successfully.")
    },
  })
}
