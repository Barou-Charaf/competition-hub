export interface ApiErrorDetail {
  field: string
  message: string
}

export interface ApiErrorBody {
  timestamp?: string
  status: number
  code: string
  message: string
  path?: string
  details: ApiErrorDetail[]
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: ApiErrorDetail[]
  readonly path?: string

  constructor(body: ApiErrorBody) {
    super(body.message)
    this.name = "ApiError"
    this.status = body.status
    this.code = body.code
    this.details = body.details ?? []
    this.path = body.path
  }

  fieldMessage(field: string) {
    return this.details.find((detail) => detail.field === field)?.message
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
