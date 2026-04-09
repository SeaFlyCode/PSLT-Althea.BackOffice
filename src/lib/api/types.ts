export interface ApiErrorPayload {
  code: string
  message: string
  fieldErrors?: Record<string, string>
}

export class ApiError extends Error {
  code: string
  fieldErrors?: Record<string, string>

  constructor(payload: ApiErrorPayload) {
    super(payload.message)
    this.name = 'ApiError'
    this.code = payload.code
    this.fieldErrors = payload.fieldErrors
  }
}

export interface ApiContext {
  latencyMs?: number
}
