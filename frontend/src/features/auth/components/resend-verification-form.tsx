import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { MailCheck } from "lucide-react"
import { useForm } from "react-hook-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { resendVerification } from "@/features/auth/api/auth-api"
import { mapServerFieldErrors } from "@/features/auth/components/form-errors"
import { resendSchema, type ResendFormValues } from "@/features/auth/schemas/auth-schemas"
import { isApiError } from "@/lib/errors"

export function ResendVerificationForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const form = useForm<ResendFormValues>({ resolver: zodResolver(resendSchema), defaultValues: { email: defaultEmail } })
  const mutation = useMutation({ mutationFn: (values: ResendFormValues) => resendVerification(values.email) })

  async function submit(values: ResendFormValues) {
    try { await mutation.mutateAsync(values) }
    catch (error) { mapServerFieldErrors(error, form.setError) }
  }

  if (mutation.isSuccess) {
    return (
      <Alert className="border-primary/30 bg-primary/5">
        <AlertTitle>Check your inbox</AlertTitle>
        <AlertDescription>{mutation.data.message}</AlertDescription>
      </Alert>
    )
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(submit)} noValidate>
      <Field label="Email address" htmlFor="resend-email" error={form.formState.errors.email?.message}>
        <Input id="resend-email" type="email" autoComplete="email" aria-invalid={!!form.formState.errors.email}
          {...form.register("email")} />
      </Field>
      {mutation.isError && (!isApiError(mutation.error) || mutation.error.details.length === 0) && (
        <Alert className="border-destructive/35 bg-destructive/5">
          <AlertTitle>Unable to resend</AlertTitle>
          <AlertDescription>{isApiError(mutation.error) ? mutation.error.message : "Please check your connection and try again."}</AlertDescription>
        </Alert>
      )}
      <Button className="w-full" disabled={mutation.isPending} type="submit">
        <MailCheck aria-hidden="true" className="size-4" />
        {mutation.isPending ? "Sending…" : "Send another verification email"}
      </Button>
    </form>
  )
}
