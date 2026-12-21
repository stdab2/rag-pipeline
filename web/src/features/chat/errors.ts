import type { ErrorMessages } from '@/shared/api/api-error'

export const chatErrorMessages: ErrorMessages = {
	CHAT_NOT_FOUND: 'This conversation no longer exists.',
	VALIDATION_ERROR: 'Your message could not be sent. Check its content and try again.',
}
