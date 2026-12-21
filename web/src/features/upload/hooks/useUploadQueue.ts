import { useReducer, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { createId } from '@/shared/lib/create-id'
import { filesQueryKey } from '@/features/files'
import { uploadApi } from '@/features/upload/api/upload.api'
import { uploadQueueReducer } from '@/features/upload/lib/upload-queue-reducer'
import { validateFile } from '@/features/upload/lib/validate-file'
import type { RejectedFile, UploadItem } from '@/features/upload/types'

export function useUploadQueue() {
	const queryClient = useQueryClient()
	const [items, dispatch] = useReducer(uploadQueueReducer, [])
	const [rejectedFiles, setRejectedFiles] = useState<RejectedFile[]>([])

	const addFiles = (files: File[]) => {
		const accepted: UploadItem[] = []
		const rejected: RejectedFile[] = []

		for (const file of files) {
			const reason = validateFile(file)
			if (reason) rejected.push({ id: createId('rejected'), name: file.name, reason })
			else accepted.push({ id: createId('upload'), file, progress: 0, status: 'queued' })
		}

		dispatch({ type: 'add', items: accepted })
		setRejectedFiles(rejected)
	}

	const removeFile = (id: string) => dispatch({ type: 'remove', id })

	const dismissRejectedFile = (id: string) =>
		setRejectedFiles((prev) => prev.filter((file) => file.id !== id))

	const uploadOne = async (item: UploadItem) => {
		try {
			await uploadApi.upload(item.file, (progress) =>
				dispatch({ type: 'progress', id: item.id, progress })
			)
			dispatch({ type: 'succeed', id: item.id })
			await queryClient.invalidateQueries({ queryKey: filesQueryKey })
		} catch (error) {
			dispatch({ type: 'fail', id: item.id, error })
		}
	}

	const startUpload = () => {
		const queued = items.filter((item) => item.status === 'queued')
		dispatch({ type: 'start', ids: queued.map((item) => item.id) })
		queued.forEach(uploadOne)
	}

	const queuedCount = items.filter((item) => item.status === 'queued').length

	return {
		items,
		rejectedFiles,
		queuedCount,
		addFiles,
		removeFile,
		dismissRejectedFile,
		startUpload,
	}
}
