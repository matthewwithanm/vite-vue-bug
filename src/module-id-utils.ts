const LOCALE_PARAM_PATTERN = /(?:^|&)locale=(\w{2})(?:&|$)/

export type ParsedLocaleId = {
	path: string
	locale: string
}

export function parseId(id: string): ParsedLocaleId | null {
	const [path, query = ''] = id.split('?', 2)
	if (!path.endsWith('.vue')) return null

	const markerMatch = query.match(LOCALE_PARAM_PATTERN)
	if (!markerMatch) return null

	return {
		path,
		locale: markerMatch[1],
	}
}

export function formatId({ path, locale }: ParsedLocaleId): string | null {
	if (!path.endsWith('.vue') || !/^\w{2}$/.test(locale)) return null
	return `${path}?locale=${locale}`
}
