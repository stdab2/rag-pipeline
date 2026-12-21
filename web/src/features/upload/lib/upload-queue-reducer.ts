import type { UploadItem } from '@/features/upload/types'

export type UploadQueueAction =
	| { type: 'add'; items: UploadItem[] }
	| { type: 'remove'; id: string }
	| { type: 'start'; ids: string[] }
	| { type: 'progress'; id: string; progress: number }
	| { type: 'succeed'; id: string }
	| { type: 'fail'; id: string; error: unknown }

function update(items: UploadItem[], id: string, changes: Partial<UploadItem>) {
	return items.map((item) => (item.id === id ? { ...item, ...changes } : item))
}

export function uploadQueueReducer(items: UploadItem[], action: UploadQueueAction): UploadItem[] {
	switch (action.type) {
		case 'add':
			return [...items, ...action.items]
		case 'remove':
			return items.filter((item) => item.id !== action.id)
		case 'start':
			return items.map((item) =>
				action.ids.includes(item.id) ? { ...item, status: 'uploading', progress: 0 } : item
			)
		case 'progress':
			return update(items, action.id, { progress: action.progress })
		case 'succeed':
			return update(items, action.id, { status: 'done', progress: 100 })
		case 'fail':
			return update(items, action.id, { status: 'error', error: action.error })
	}
}
