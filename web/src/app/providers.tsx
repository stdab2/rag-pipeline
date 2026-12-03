import { useState, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { isApiError } from '@/shared/api/api-error'

const MAX_RETRIES = 2

function shouldRetry(failureCount: number, error: unknown) {
	if (isApiError(error) && error.status >= 400 && error.status < 500) return false
	return failureCount < MAX_RETRIES
}

function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 30_000,
				retry: shouldRetry,
			},
		},
	})
}

export function AppProviders({ children }: { children: ReactNode }) {
	const [queryClient] = useState(createQueryClient)
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
