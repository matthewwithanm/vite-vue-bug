const LOCALE_PATH_PATTERN = /^(.*):(\w{2})\.([a-zA-Z0-9]+)$/

export type ParsedLocaleId = {
	path: string
	locale: string
}

export function parseId(id: string): ParsedLocaleId | null {
	const match = id.match(LOCALE_PATH_PATTERN)
	if (!match) return null

	const basePath = match[1]
	const locale = match[2]
	const ext = match[3]
	const path = `${basePath}.${ext}`

	return {
		path,
		locale,
	}
}

export function formatId({ path, locale }: ParsedLocaleId): string | null {
	const match = path.match(/^(.*)\.([a-zA-Z0-9]+)$/)
	if (!match || !/^\w{2}$/.test(locale)) return null

	const basePath = match[1]
	const ext = match[2]
	return `${basePath}:${locale}.${ext}`
}
