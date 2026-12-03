import { env } from '@/shared/config/env'
import { ApiError, parseErrorEnvelope } from '@/shared/api/api-error'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface RequestOptions {
	method?: HttpMethod
	body?: unknown
	headers?: HeadersInit
	signal?: AbortSignal | undefined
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

export interface StreamEvent<T> {
	event: string
	data: T
}

function parseEventBlock(block: string): { event: string; data: string } | null {
	let event = 'message'
	const dataLines: string[] = []

	for (const line of block.split(/\r?\n/)) {
		if (line === '' || line.startsWith(':')) continue
		const separator = line.indexOf(':')
		const field = separator === -1 ? line : line.slice(0, separator)
		const rawValue = separator === -1 ? '' : line.slice(separator + 1)
		const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue

		if (field === 'event') event = value
		else if (field === 'data') dataLines.push(value)
	}

	if (dataLines.length === 0) return null
	return { event, data: dataLines.join('\n') }
}

function toStreamEvent<T>(block: string, status: number): StreamEvent<T> | null {
	const parsed = parseEventBlock(block)
	if (!parsed) return null

	let data: unknown
	try {
		data = JSON.parse(parsed.data)
	} catch {
		throw new ApiError(status, { code: 'UNKNOWN_ERROR', message: 'Invalid stream event' })
	}

	if (parsed.event === 'error') {
		throw new ApiError(
			status,
			parseErrorEnvelope(data) ?? { code: 'UNKNOWN_ERROR', message: 'Stream failed' }
		)
	}

	return { event: parsed.event, data: data as T }
}

export async function stream<T>(
	path: string,
	options: RequestOptions,
	onEvent: (event: StreamEvent<T>) => void
): Promise<void> {
	const response = await send(path, options)
	if (!response.body) {
		throw new ApiError(response.status, { code: 'UNKNOWN_ERROR', message: 'Empty stream' })
	}

	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
	let buffer = ''

	try {
		for (;;) {
			const { done, value } = await reader.read()
			if (done) break

			buffer += value
			const blocks = buffer.split(/\r?\n\r?\n/)
			buffer = blocks.pop() ?? ''

			for (const block of blocks) {
				const event = toStreamEvent<T>(block, response.status)
				if (event) onEvent(event)
			}
		}

		const event = toStreamEvent<T>(buffer, response.status)
		if (event) onEvent(event)
	} catch (error) {
		await reader.cancel().catch(() => undefined)
		throw error
	}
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
	stream,
}
