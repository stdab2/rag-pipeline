import { useQuery } from '@tanstack/react-query'
import { filesApi, filesQueryKey } from '@/features/files/api/files.api'

export function useFiles() {
	return useQuery({
		queryKey: filesQueryKey,
		queryFn: ({ signal }) => filesApi.list(signal),
	})
}
