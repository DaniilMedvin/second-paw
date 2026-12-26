import type { Api } from './types.ts'

export const isDemo = import.meta.env.MODE === 'demo'

export const api: Api = isDemo ? (await import('./demo.ts')).demoApi : (await import('./http.ts')).httpApi
