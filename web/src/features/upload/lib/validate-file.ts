import {
	ACCEPTED_EXTENSIONS,
	FILE_NAME_MAX_LENGTH,
	MAX_FILE_SIZE_BYTES,
	MAX_FILE_SIZE_MB,
} from '@/features/upload/constants'

function getExtension(name: string) {
	const index = name.lastIndexOf('.')
	return index === -1 ? '' : name.slice(index).toLowerCase()
}

export function validateFile(file: File): string | null {
	if (!ACCEPTED_EXTENSIONS.includes(getExtension(file.name))) {
		return `Unsupported file type. Accepted: ${ACCEPTED_EXTENSIONS.join(', ')}`
	}
	if (file.size === 0) return 'File is empty'
	if (file.size > MAX_FILE_SIZE_BYTES) return `File is larger than ${MAX_FILE_SIZE_MB} MB`
	if (file.name.length > FILE_NAME_MAX_LENGTH) {
		return `File name is longer than ${FILE_NAME_MAX_LENGTH} characters`
	}
	return null
}
