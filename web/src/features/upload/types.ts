export type UploadStatus = 'queued' | 'uploading' | 'done' | 'error'

export interface UploadItem {
	id: string
	file: File
	progress: number
	status: UploadStatus
	error?: unknown
}

export interface RejectedFile {
	id: string
	name: string
	reason: string
}

export interface UploadProgressEvent {
	progress: number
	stage: string
}
