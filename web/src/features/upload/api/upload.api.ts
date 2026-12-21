import { http } from '@/shared/api/http-client'
import type { UploadProgressEvent } from '@/features/upload/types'

export const uploadApi = {
	upload: (file: File, onProgress: (progress: number) => void, signal?: AbortSignal) => {
		const formData = new FormData()
		formData.append('uploaded_file', file)
		return http.stream<UploadProgressEvent>(
			'/files/uploadfile',
			{ method: 'POST', body: formData, signal },
			({ data }) => onProgress(data.progress)
		)
	},
}
