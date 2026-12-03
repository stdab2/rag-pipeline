const apiBaseUrl: unknown = import.meta.env.VITE_API_BASE_URL

if (typeof apiBaseUrl !== 'string' || apiBaseUrl === '') {
	throw new Error('VITE_API_BASE_URL is not defined')
}

export const env = {
	apiBaseUrl: apiBaseUrl.replace(/\/+$/, ''),
}
