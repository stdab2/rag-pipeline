import type { ErrorMessages } from '@/shared/api/api-error'
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_MB } from '@/features/upload/constants'

export const uploadErrorMessages: ErrorMessages = {
	UNSUPPORTED_FILE_TYPE: `Unsupported file type. Accepted: ${ACCEPTED_EXTENSIONS.join(', ')}`,
	FILE_TOO_LARGE: `File is larger than ${MAX_FILE_SIZE_MB} MB`,
}
