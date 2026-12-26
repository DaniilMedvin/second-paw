import seedPets from '../../../seed/pets.json'
import seedRequests from '../../../seed/requests.json'
import { matches } from '../utils/petFilter.ts'
import { validateAdoption, validatePet } from '../utils/validate.ts'
import { moveRequest, setPetStatus } from './adoptionRules.ts'
import {
  ApiError,
  type AdoptionRequest,
  type Api,
  type FieldErrors,
  type PetDetails,
  type PetInput,
  type PetPhoto,
  type PetStatus,
} from './types.ts'

type StoredPet = Omit<PetDetails, 'photo'>
type StoredRequest = Omit<AdoptionRequest, 'petName' | 'petStatus'>
type State = { pets: StoredPet[]; requests: StoredRequest[]; nextId: number; signedIn: boolean }

const KEY = 'second-paw-demo-1'
const MAX_PHOTOS = 8
const ORDER: PetStatus[] = ['lookingForHome', 'meeting', 'home']

function seed(): State {
  let nextId = seedPets.length + 1
  const pets = seedPets.map(({ ageMonths, kids, dogs, cats, photos, ...pet }, index) => {
    const born = new Date()
    born.setMonth(born.getMonth() - ageMonths)
    return {
      ...pet,
      id: index + 1,
      birthDate: born.toISOString().slice(0, 10),
      goodWithKids: kids,
      goodWithDogs: dogs,
      goodWithCats: cats,
      photos: photos.map((name) => ({
        id: nextId++,
        large: `${import.meta.env.BASE_URL}photos/${name}-1600.webp`,
        small: `${import.meta.env.BASE_URL}photos/${name}-800.webp`,
      })),
    } as StoredPet
  })
  const requests = seedRequests.map(({ pet, hoursAgo, ...request }) => ({
    ...request,
    id: nextId++,
    petId: pets.find((p) => p.name === pet)!.id,
    createdAt: new Date(Date.now() - hoursAgo * 3_600_000).toISOString(),
  })) as StoredRequest[]
  return { pets, requests, nextId, signedIn: false }
}

function read(): State {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return JSON.parse(saved) as State
  } catch {
    // Хранилище закрыто настройками или повреждено: начинаем с исходных данных
  }
  return seed()
}

let state = read()

// Меняем копию: если правило не пустит или не хватит места, прежние данные останутся
function change<T>(work: (draft: State) => T): T {
  const draft = structuredClone(state)
  const result = work(draft)
  try {
    localStorage.setItem(KEY, JSON.stringify(draft))
  } catch {
    throw new ApiError(507, 'В демо закончилось место в браузере. Удалите одно из загруженных фото.')
  }
  state = draft
  return result
}

const notFound = () => new ApiError(404, 'Не нашли такую страницу')

function find<T extends { id: number }>(list: T[], id: number): T {
  const found = list.find((x) => x.id === id)
  if (!found) throw notFound()
  return found
}

const details = (pet: StoredPet): PetDetails => ({ ...pet, photo: pet.photos[0] ?? null })

function check(errors: FieldErrors) {
  if (Object.keys(errors).length) throw new ApiError(400, 'Проверьте отмеченные поля', errors)
}

function staffOnly() {
  if (!state.signedIn) throw new ApiError(401, 'Войдите ещё раз')
}

async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file).catch(() => {
    throw new ApiError(400, 'Не получилось прочитать картинку. Подойдёт JPEG, PNG или WebP до 10 МБ.')
  })
  const scale = Math.min(1, 900 / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/webp', 0.75)
}

function editPhotos(petId: number, edit: (photos: PetPhoto[], draft: State) => PetPhoto[]) {
  staffOnly()
  return change((draft) => {
    const pet = find(draft.pets, petId)
    pet.photos = edit(pet.photos, draft)
    return details(pet)
  })
}

export const demoApi: Api = {
  async pets(filter = {}) {
    return state.pets
      .filter((pet) => matches(pet, filter, new Date()))
      .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status))
      .map(details)
  },
  async pet(id) {
    return details(find(state.pets, id))
  },
  async apply(petId, { consent, ...input }) {
    check(validateAdoption({ consent, ...input }))
    return change((draft) => {
      const pet = find(draft.pets, petId)
      if (pet.status !== 'lookingForHome') throw new ApiError(409, `${pet.name} сейчас не принимает новые анкеты`)
      const number = draft.nextId++
      draft.requests.unshift({
        ...input,
        housing: input.housing!,
        id: number,
        petId,
        status: 'new',
        note: '',
        createdAt: new Date().toISOString(),
      })
      return { number }
    })
  },
  async me() {
    staffOnly()
    return { login: 'демо' }
  },
  async login() {
    change((draft) => void (draft.signedIn = true))
    return { login: 'демо' }
  },
  async logout() {
    change((draft) => void (draft.signedIn = false))
  },
  async requests() {
    staffOnly()
    return state.requests.map((request) => {
      const pet = find(state.pets, request.petId)
      return { ...request, petName: pet.name, petStatus: pet.status }
    })
  },
  async moveRequest(id, status) {
    staffOnly()
    change((draft) => {
      const request = find(draft.requests, id)
      const samePet = draft.requests.filter((r) => r.petId === request.petId)
      moveRequest(find(draft.pets, request.petId), samePet, request, status)
    })
  },
  async saveNote(id, note) {
    staffOnly()
    change((draft) => void (find(draft.requests, id).note = note.trim()))
  },
  async createPet(input: PetInput) {
    staffOnly()
    check(validatePet(input))
    return change((draft) => {
      const pet: StoredPet = { ...input, id: draft.nextId++, status: 'lookingForHome', photos: [] }
      draft.pets.unshift(pet)
      return details(pet)
    })
  },
  async updatePet(id, input) {
    staffOnly()
    check(validatePet(input))
    return change((draft) => details(Object.assign(find(draft.pets, id), input)))
  },
  async deletePet(id) {
    staffOnly()
    change((draft) => {
      find(draft.pets, id)
      draft.pets = draft.pets.filter((p) => p.id !== id)
      draft.requests = draft.requests.filter((r) => r.petId !== id)
    })
  },
  async setPetStatus(id, status) {
    staffOnly()
    return change((draft) => {
      const pet = find(draft.pets, id)
      setPetStatus(pet, draft.requests.filter((r) => r.petId === id), status)
      return details(pet)
    })
  },
  async addPhoto(petId, file) {
    const url = await shrink(file)
    return editPhotos(petId, (photos, draft) => {
      if (photos.length >= MAX_PHOTOS) throw new ApiError(409, `У питомца уже ${MAX_PHOTOS} фото. Удалите лишнее.`)
      return [...photos, { id: draft.nextId++, large: url, small: url }]
    })
  },
  async makeMainPhoto(petId, photoId) {
    return editPhotos(petId, (photos) => [find(photos, photoId), ...photos.filter((p) => p.id !== photoId)])
  },
  async deletePhoto(petId, photoId) {
    return editPhotos(petId, (photos) => photos.filter((p) => p.id !== photoId))
  },
}
