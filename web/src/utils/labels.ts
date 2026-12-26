import type { Housing, PetSize, PetStatus, PetSummary, RequestStatus } from '../api/types.ts'

const rules = new Intl.PluralRules('ru')

export function plural(count: number, one: string, few: string, many: string) {
  const form = rules.select(count)
  return `${count} ${form === 'one' ? one : form === 'few' ? few : many}`
}

export function ageLabel(birthDate: string, today = new Date()) {
  const born = new Date(birthDate)
  let months = (today.getFullYear() - born.getFullYear()) * 12 + today.getMonth() - born.getMonth()
  if (today.getDate() < born.getUTCDate()) months--
  if (months < 1) return 'меньше месяца'
  if (months < 12) return plural(months, 'месяц', 'месяца', 'месяцев')
  return plural(Math.floor(months / 12), 'год', 'года', 'лет')
}

export const SIZE_LABEL: Record<PetSize, string> = { small: 'маленький', medium: 'средний', large: 'большой' }

const SIZE_FEMALE: Record<PetSize, string> = { small: 'маленькая', medium: 'средняя', large: 'большая' }

export const HOUSING_LABEL: Record<Housing, string> = {
  flat: 'Своя квартира',
  house: 'Дом с двором',
  rented: 'Съёмное жильё',
}

export const REQUEST_LABEL: Record<RequestStatus, string> = {
  new: 'Новая',
  meeting: 'Знакомство',
  approved: 'Питомец дома',
  declined: 'Отказ',
}

export const PET_STATUS_LABEL: Record<PetStatus, string> = {
  lookingForHome: 'Ищет дом',
  meeting: 'На знакомстве',
  home: 'Дома',
}

export const sexLabel = ({ species, sex }: Pick<PetSummary, 'species' | 'sex'>) => {
  if (species === 'dog') return sex === 'male' ? 'мальчик' : 'девочка'
  return sex === 'male' ? 'кот' : 'кошка'
}

// Одной строкой под карточкой; размер важен только для собак
export function shortFacts(pet: PetSummary) {
  const facts = [sexLabel(pet), ageLabel(pet.birthDate)]
  if (pet.species === 'dog') facts.push((pet.sex === 'female' ? SIZE_FEMALE : SIZE_LABEL)[pet.size])
  return facts.join(', ')
}
