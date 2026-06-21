import { readFile } from 'node:fs/promises'
import type { ModuleNode, Plugin } from 'vite'
import {
	formatId,
	parseId,
} from './module-id-utils'

const LOCALES = ['en', 'es'] as const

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

		/**
		 * Without this, style HMR won't work.
		 *
		 * With it, style HMR kind of works, but requires 2 saves to update.
		 */
		handleHotUpdate({ file, server, timestamp }) {
			const rootModules = [
				...(server.moduleGraph.getModulesByFile(file) ?? []),
				...getLocaleModules(file, server.moduleGraph),
			]
			const modulesToInvalidate = collectVueSubmodules(rootModules)

			if (modulesToInvalidate.length === 0) return

			const seen = new Set<ModuleNode>()
			for (const mod of modulesToInvalidate) {
				server.moduleGraph.invalidateModule(mod, seen, timestamp, true)
			}

			return modulesToInvalidate
		},
	}
}

function getLocaleModules(file: string, moduleGraph: Plugin['handleHotUpdate'] extends never ? never : { getModuleById(id: string): ModuleNode | undefined }) {
	return LOCALES
		.map((locale) => formatId({ path: file, locale }))
		.filter((id): id is string => id !== null)
		.map((id) => moduleGraph.getModuleById(id))
		.filter((mod): mod is ModuleNode => mod !== undefined)
}

function collectVueSubmodules(modules: Iterable<ModuleNode>) {
	const collected = new Set<ModuleNode>()

	for (const mod of modules) {
		collected.add(mod)
		for (const imported of mod.importedModules) {
			if (imported.id?.includes('?vue&type=')) {
				collected.add(imported)
			}
		}
	}

	return [...collected]
}
