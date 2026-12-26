import type { AgeGroup, PetFilter, PetSize, PetSummary, Species } from '../api/types.ts'

const SPECIES: Species[] = ['dog', 'cat']
const AGES: AgeGroup[] = ['young', 'adult', 'senior']
const SIZES: PetSize[] = ['small', 'medium', 'large']

const oneOf = <T extends string>(list: T[], value: string | null) => list.find((x) => x === value)

// Адрес правят руками и присылают в чатах, поэтому незнакомые значения просто пропускаем
export function parseFilter(params: URLSearchParams): PetFilter {
  return {
    species: oneOf(SPECIES, params.get('species')),
    age: oneOf(AGES, params.get('age')),
    size: oneOf(SIZES, params.get('size')),
    kids: params.get('kids') === 'true' || undefined,
  }
}

export function toQuery(filter: PetFilter): string {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(filter)) {
    if (value) params.set(name, String(value))
  }
  return params.size ? `?${params}` : ''
}

const yearsAgo = (today: Date, years: number) => {
  const date = new Date(today)
  date.setFullYear(date.getFullYear() - years)
  return date.toISOString().slice(0, 10)
}

export function ageGroup(birthDate: string, today: Date): AgeGroup {
  if (birthDate > yearsAgo(today, 1)) return 'young'
  return birthDate > yearsAgo(today, 8) ? 'adult' : 'senior'
}

export function matches(pet: Pick<PetSummary, 'species' | 'size' | 'birthDate' | 'goodWithKids'>, filter: PetFilter, today: Date) {
  return (
    (!filter.species || pet.species === filter.species) &&
    (!filter.size || pet.size === filter.size) &&
    (!filter.age || ageGroup(pet.birthDate, today) === filter.age) &&
    (!filter.kids || pet.goodWithKids)
  )
}
