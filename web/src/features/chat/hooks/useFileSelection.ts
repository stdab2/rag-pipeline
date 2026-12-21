import { useMemo, useState } from 'react'
import type { StoredFile } from '@/features/files'

export function useFileSelection(files: StoredFile[]) {
	const [selectedIds, setSelectedIds] = useState<Set<string> | null>(null)

	const selected = useMemo(() => {
		const existingIds = new Set(files.map((file) => file.id))
		const ids = selectedIds ?? new Set(files.slice(0, 1).map((file) => file.id))
		return new Set([...ids].filter((id) => existingIds.has(id)))
	}, [files, selectedIds])

	const selectedFiles = useMemo(
		() => files.filter((file) => selected.has(file.id)),
		[files, selected]
	)

	const toggle = (id: string) => {
		const next = new Set(selected)
		if (next.has(id)) next.delete(id)
		else next.add(id)
		setSelectedIds(next)
	}

	return { selected, selectedFiles, toggle }
}
