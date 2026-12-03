import { useMutation } from '@tanstack/react-query'
import { filesApi } from '@/features/files/api/files.api'

export function useReindexFile() {
	return useMutation({
		mutationFn: (fileId: string) => filesApi.reindex(fileId),
	})
}
