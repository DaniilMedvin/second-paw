export type Species = 'dog' | 'cat'
export type Sex = 'male' | 'female'
export type PetSize = 'small' | 'medium' | 'large'
export type PetStatus = 'lookingForHome' | 'meeting' | 'home'
export type AgeGroup = 'young' | 'adult' | 'senior'
export type Housing = 'flat' | 'house' | 'rented'
export type RequestStatus = 'new' | 'meeting' | 'approved' | 'declined'

export type PetPhoto = { id: number; large: string; small: string }

export type PetSummary = {
  id: number
  name: string
  species: Species
  sex: Sex
  size: PetSize
  birthDate: string
  goodWithKids: boolean
  goodWithDogs: boolean
  goodWithCats: boolean
  summary: string
  status: PetStatus
  photo: PetPhoto | null
}

export type PetDetails = PetSummary & { story: string; care: string; photos: PetPhoto[] }

export type PetInput = Omit<PetDetails, 'id' | 'status' | 'photo' | 'photos'>

export type PetFilter = { species?: Species; age?: AgeGroup; size?: PetSize; kids?: boolean }

export type AdoptionInput = {
  name: string
  phone: string
  email: string
  housing: Housing | null
  hasKids: boolean
  hasPets: boolean
  about: string
  consent: boolean
}

export type AdoptionRequest = Omit<AdoptionInput, 'consent' | 'housing'> & {
  id: number
  petId: number
  petName: string
  petStatus: PetStatus
  housing: Housing
  status: RequestStatus
  note: string
  createdAt: string
}

export type FieldErrors = Record<string, string>

export class ApiError extends Error {
  readonly status: number
  readonly fields: FieldErrors

  constructor(status: number, message: string, fields: FieldErrors = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export interface Api {
  pets(filter?: PetFilter): Promise<PetSummary[]>
  pet(id: number): Promise<PetDetails>
  apply(petId: number, input: AdoptionInput): Promise<{ number: number }>
  me(): Promise<{ login: string }>
  login(login: string, password: string): Promise<{ login: string }>
  logout(): Promise<void>
  requests(): Promise<AdoptionRequest[]>
  moveRequest(id: number, status: RequestStatus): Promise<void>
  saveNote(id: number, note: string): Promise<void>
  createPet(input: PetInput): Promise<PetDetails>
  updatePet(id: number, input: PetInput): Promise<PetDetails>
  deletePet(id: number): Promise<void>
  setPetStatus(id: number, status: PetStatus): Promise<PetDetails>
  addPhoto(petId: number, file: File): Promise<PetDetails>
  makeMainPhoto(petId: number, photoId: number): Promise<PetDetails>
  deletePhoto(petId: number, photoId: number): Promise<PetDetails>
}
