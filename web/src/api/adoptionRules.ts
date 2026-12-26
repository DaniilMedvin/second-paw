import { ApiError, type PetStatus, type RequestStatus } from './types.ts'

type Pet = { name: string; status: PetStatus }
type Request = { status: RequestStatus }

// Те же правила, что в AdoptionRules.cs: в демо сервера нет, и их применяет браузер
export function moveRequest(pet: Pet, all: Request[], request: Request, target: RequestStatus) {
  switch (`${request.status}>${target}`) {
    case 'new>meeting':
      if (pet.status !== 'lookingForHome') {
        throw new ApiError(409, `${pet.name}: знакомство уже назначено или питомец дома`)
      }
      request.status = 'meeting'
      pet.status = 'meeting'
      break
    case 'meeting>approved':
      setPetStatus(pet, all, 'home')
      break
    case 'meeting>declined':
      request.status = 'declined'
      pet.status = 'lookingForHome'
      break
    case 'new>declined':
      request.status = 'declined'
      break
    case 'declined>new':
      request.status = 'new'
      break
    default:
      throw new ApiError(409, 'Анкету уже разобрали. Обновите страницу.')
  }
}

export function setPetStatus(pet: Pet, all: Request[], status: PetStatus) {
  pet.status = status
  for (const request of all) {
    if (status === 'lookingForHome' && request.status === 'meeting') request.status = 'new'
    else if (status === 'home' && request.status === 'meeting') request.status = 'approved'
    else if (status === 'home' && request.status === 'new') request.status = 'declined'
  }
}
