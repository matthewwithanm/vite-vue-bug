import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'
import {
	formatId,
	parseId,
} from './module-id-utils'

export default function virtualComponentPlugin(): Plugin {
	return {
		name: 'virtual-component-plugin',
		enforce: 'pre',
		async resolveId(source, importer) {
			const parsedId = parseId(source)
			if (!parsedId) return null

			const { path, locale } = parsedId
			const resolved = await this.resolve(path, importer, { skipSelf: true })
			if (!resolved) return null

			return formatId({ path: resolved.id, locale })
		},
		async load(id) {
			if (id.includes('?vue')) return null

			const parsedId = parseId(id)
			if (!parsedId) return null

			const { path } = parsedId

			const [watchPath] = path.split('?', 1)
			this.addWatchFile(watchPath)
			return readFile(watchPath, 'utf8')
		},
	}
}
