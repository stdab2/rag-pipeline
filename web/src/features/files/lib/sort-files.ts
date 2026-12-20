import { toDate } from '@/shared/lib/format'
import type { StoredFile } from '@/features/files/types'

export type SortKey = 'name' | 'size' | 'uploadedAt'

export function sortFiles(files: StoredFile[], key: SortKey, asc: boolean) {
	return [...files].sort((a, b) => {
		let cmp = 0
		if (key === 'name') cmp = a.name.localeCompare(b.name)
		if (key === 'size') cmp = a.size - b.size
		if (key === 'uploadedAt')
			cmp = toDate(a.created_at).getTime() - toDate(b.created_at).getTime()
		return asc ? cmp : -cmp
	})
}
