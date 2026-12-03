import { env } from '@/shared/config/env'
import { ApiError, parseErrorEnvelope } from '@/shared/api/api-error'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface RequestOptions {
	method?: HttpMethod
	body?: unknown
	headers?: HeadersInit
	signal?: AbortSignal
}

type MethodOptions = Omit<RequestOptions, 'method' | 'body'>

function buildInit({ method = 'GET', body, headers, signal }: RequestOptions): RequestInit {
	const requestHeaders = new Headers(headers)
	let requestBody: BodyInit | null = null

	if (body instanceof FormData) {
		requestBody = body
	} else if (body !== undefined) {
		requestHeaders.set('Content-Type', 'application/json')
		requestBody = JSON.stringify(body)
	}

	return { method, headers: requestHeaders, body: requestBody, signal: signal ?? null }
}

function isAbortError(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError'
}

async function toApiError(response: Response): Promise<ApiError> {
	const payload: unknown = await response.json().catch(() => null)
	const body = parseErrorEnvelope(payload) ?? {
		code: 'UNKNOWN_ERROR',
		message: response.statusText || `Request failed with status ${response.status}`,
	}
	return new ApiError(response.status, body)
}

async function send(path: string, options: RequestOptions): Promise<Response> {
	let response: Response
	try {
		response = await fetch(`${env.apiBaseUrl}${path}`, buildInit(options))
	} catch (error) {
		if (isAbortError(error)) throw error
		throw new ApiError(0, { code: 'NETWORK_ERROR', message: 'Network request failed' })
	}

	if (!response.ok) throw await toApiError(response)
	return response
}

async function parseJson<T>(response: Response): Promise<T> {
	const text = await response.text()
	if (!text) return undefined as T
	try {
		return JSON.parse(text) as T
	} catch {
		throw new ApiError(response.status, {
			code: 'UNKNOWN_ERROR',
			message: 'Invalid JSON response',
		})
	}
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
	const response = await send(path, options)
	return parseJson<T>(response)
}

export const http = {
	get: <T>(path: string, options: MethodOptions = {}) =>
		request<T>(path, { ...options, method: 'GET' }),
	post: <T>(path: string, body?: unknown, options: MethodOptions = {}) =>
		request<T>(path, { ...options, method: 'POST', body }),
	put: <T>(path: string, body?: unknown, options: MethodOptions = {}) =>
		request<T>(path, { ...options, method: 'PUT', body }),
	patch: <T>(path: string, body?: unknown, options: MethodOptions = {}) =>
		request<T>(path, { ...options, method: 'PATCH', body }),
	delete: <T>(path: string, body?: unknown, options: MethodOptions = {}) =>
		request<T>(path, { ...options, method: 'DELETE', body }),
}
