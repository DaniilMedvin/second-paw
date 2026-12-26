import { toQuery } from '../utils/petFilter.ts'
import { ApiError, type Api, type FieldErrors } from './types.ts'

const FALLBACK: Record<number, string> = {
  401: 'Войдите ещё раз',
  404: 'Не нашли такую страницу',
  413: 'Файл слишком большой, подойдёт до 10 МБ',
  429: 'Слишком много попыток. Подождите минуту и попробуйте снова.',
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Нет связи с сервером. Проверьте интернет и попробуйте снова.')
  }
  if (!response.ok) throw await toError(response)
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

async function toError(response: Response) {
  const problem = await response.json().catch(() => ({}))
  const fields: FieldErrors = {}
  for (const [name, messages] of Object.entries((problem.errors ?? {}) as Record<string, string[]>)) {
    fields[name.charAt(0).toLowerCase() + name.slice(1)] = messages[0] ?? ''
  }
  const message =
    problem.detail ??
    FALLBACK[response.status] ??
    (Object.keys(fields).length ? 'Проверьте отмеченные поля' : 'Что-то сломалось у нас. Попробуйте ещё раз.')
  return new ApiError(response.status, message, fields)
}

export const httpApi: Api = {
  pets: (filter = {}) => send('GET', `/pets${toQuery(filter)}`),
  pet: (id) => send('GET', `/pets/${id}`),
  apply: (petId, input) => send('POST', `/pets/${petId}/requests`, input),
  me: () => send('GET', '/auth/me'),
  login: (login, password) => send('POST', '/auth/login', { login, password }),
  logout: () => send('POST', '/auth/logout'),
  requests: () => send('GET', '/admin/requests'),
  moveRequest: (id, status) => send('PUT', `/admin/requests/${id}/status`, { status }),
  saveNote: (id, note) => send('PUT', `/admin/requests/${id}/note`, { note }),
  createPet: (input) => send('POST', '/admin/pets', input),
  updatePet: (id, input) => send('PUT', `/admin/pets/${id}`, input),
  deletePet: (id) => send('DELETE', `/admin/pets/${id}`),
  setPetStatus: (id, status) => send('PUT', `/admin/pets/${id}/status`, { status }),
  addPhoto: (petId, file) => {
    const form = new FormData()
    form.append('file', file)
    return send('POST', `/admin/pets/${petId}/photos`, form)
  },
  makeMainPhoto: (petId, photoId) => send('PUT', `/admin/pets/${petId}/photos/${photoId}/main`),
  deletePhoto: (petId, photoId) => send('DELETE', `/admin/pets/${petId}/photos/${photoId}`),
}
