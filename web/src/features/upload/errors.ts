import type { ErrorMessages } from '@/shared/api/api-error'
import { ACCEPTED_EXTENSIONS } from '@/features/upload/constants'

export const uploadErrorMessages: ErrorMessages = {
	UNSUPPORTED_FILE_TYPE: `Unsupported file type. Accepted: ${ACCEPTED_EXTENSIONS.join(', ')}`,
}
