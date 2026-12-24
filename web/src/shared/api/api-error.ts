export type BackendErrorCode =
	| 'VALIDATION_ERROR'
	| 'NOT_FOUND'
	| 'METHOD_NOT_ALLOWED'
	| 'HTTP_ERROR'
	| 'INTERNAL_ERROR'
	| 'FILE_NOT_FOUND'
	| 'UNSUPPORTED_FILE_TYPE'
	| 'INVALID_FILE_NAME'
	| 'FILE_TOO_LARGE'
	| 'CHAT_NOT_FOUND'
	| 'AI_PROVIDER_ERROR'

export type ApiErrorCode = BackendErrorCode | 'NETWORK_ERROR' | 'UNKNOWN_ERROR'

export interface ApiErrorBody {
	code: ApiErrorCode
	message: string
	details?: unknown
}

export class ApiError extends Error {
	readonly status: number
	readonly code: ApiErrorCode
	readonly details: unknown

	constructor(status: number, body: ApiErrorBody) {
		super(body.message)
		this.name = 'ApiError'
		this.status = status
		this.code = body.code
		this.details = body.details
	}
}

export function isApiError(error: unknown): error is ApiError {
	return error instanceof ApiError
}

export function parseErrorEnvelope(payload: unknown): ApiErrorBody | null {
	if (typeof payload !== 'object' || payload === null || !('error' in payload)) return null
	const { error } = payload
	if (typeof error !== 'object' || error === null) return null
	if (!('code' in error) || typeof error.code !== 'string') return null
	if (!('message' in error) || typeof error.message !== 'string') return null
	return {
		code: error.code as ApiErrorCode,
		message: error.message,
		details: 'details' in error ? error.details : undefined,
	}
}

export type ErrorMessages = Partial<Record<ApiErrorCode, string>>

const UNKNOWN_ERROR_MESSAGE = 'An unexpected error occurred.'

const DEFAULT_ERROR_MESSAGES: ErrorMessages = {
	NETWORK_ERROR: 'Unable to reach the server. Check your connection and try again.',
	INTERNAL_ERROR: 'Something went wrong on our side. Please try again.',
	AI_PROVIDER_ERROR: 'The AI provider failed to respond. Please try again.',
	UNKNOWN_ERROR: UNKNOWN_ERROR_MESSAGE,
}

export function getErrorMessage(error: unknown, overrides: ErrorMessages = {}): string {
	if (isApiError(error)) {
		return overrides[error.code] ?? DEFAULT_ERROR_MESSAGES[error.code] ?? error.message
	}
	if (error instanceof Error && error.message) return error.message
	return UNKNOWN_ERROR_MESSAGE
}
