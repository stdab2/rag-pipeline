import { http } from '@/shared/api/http-client'
import type { StoredFile } from '@/features/files/types'

export const filesQueryKey = ['files'] as const

export const filesApi = {
	list: (signal?: AbortSignal) => http.get<StoredFile[]>('/files', { signal }),
	delete: (fileIds: string[]) => http.delete<void>('/files', { file_ids: fileIds }),
	reindex: (fileId: string) => http.post<void>(`/files/${encodeURIComponent(fileId)}/reindex`),
}
