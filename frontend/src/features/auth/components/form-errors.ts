import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { isApiError } from "@/lib/errors"

export function mapServerFieldErrors<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) {
  if (!isApiError(error)) return false
  let mapped = false
  error.details.forEach((detail) => {
    if (!detail.field) return
    const field = detail.field.includes(".") ? detail.field.split(".").at(-1)! : detail.field
    setError(field as Path<T>, { type: "server", message: detail.message })
    mapped = true
  })
  return mapped
}
