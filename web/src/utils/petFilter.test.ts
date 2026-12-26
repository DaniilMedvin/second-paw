import assert from 'node:assert/strict'
import { test } from 'node:test'
import { moveRequest } from '../api/adoptionRules.ts'
import type { PetStatus, RequestStatus } from '../api/types.ts'
import { ageLabel } from './labels.ts'
import { ageGroup, matches, parseFilter, toQuery } from './petFilter.ts'

const today = new Date('2026-12-26T12:00:00Z')

test('фильтр переживает путь в адрес и обратно', () => {
  const filter = { species: 'dog', age: 'young', size: undefined, kids: true } as const
  assert.deepEqual(parseFilter(new URLSearchParams(toQuery(filter))), filter)
  assert.equal(toQuery({}), '')
})

test('чужие значения в адресе не ломают каталог', () => {
  const filter = parseFilter(new URLSearchParams('species=hamster&size=7&kids=1'))
  assert.equal(toQuery(filter), '')
})

test('границы возраста: год и восемь лет', () => {
  assert.equal(ageGroup('2025-12-27', today), 'young')
  assert.equal(ageGroup('2025-12-26', today), 'adult')
  assert.equal(ageGroup('2018-12-27', today), 'adult')
  assert.equal(ageGroup('2018-12-26', today), 'senior')
})

test('фильтр «дружит с детьми»', () => {
  const pet = { species: 'cat', size: 'small', birthDate: '2024-01-01', goodWithKids: false } as const
  assert.equal(matches(pet, { species: 'cat' }, today), true)
  assert.equal(matches(pet, { kids: true }, today), false)
})

test('возраст словами', () => {
  assert.equal(ageLabel('2026-12-20', today), 'меньше месяца')
  assert.equal(ageLabel('2026-08-01', today), '4 месяца')
  assert.equal(ageLabel('2025-12-26', today), '1 год')
  assert.equal(ageLabel('2015-10-01', today), '11 лет')
})

test('одобренная анкета отправляет питомца домой и закрывает остальные', () => {
  const pet: { name: string; status: PetStatus } = { name: 'Кекс', status: 'lookingForHome' }
  const requests: { status: RequestStatus }[] = [{ status: 'new' }, { status: 'new' }]
  moveRequest(pet, requests, requests[0]!, 'meeting')
  assert.throws(() => moveRequest(pet, requests, requests[1]!, 'meeting'))
  moveRequest(pet, requests, requests[0]!, 'approved')
  assert.deepEqual([pet.status, ...requests.map((r) => r.status)], ['home', 'approved', 'declined'])
})
