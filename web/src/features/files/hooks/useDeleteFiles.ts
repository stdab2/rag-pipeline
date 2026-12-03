import { useMutation, useQueryClient } from '@tanstack/react-query'
import { filesApi, filesQueryKey } from '@/features/files/api/files.api'

export function useDeleteFiles() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: (fileIds: string[]) => filesApi.delete(fileIds),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: filesQueryKey }),
	})
}
