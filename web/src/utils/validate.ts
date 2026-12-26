import type { AdoptionInput, FieldErrors, PetInput } from '../api/types.ts'

// Дублирует проверки сервера, чтобы показать ошибку сразу; решает всё равно сервер
export function validateAdoption(input: AdoptionInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.name.trim()) errors.name = 'Напишите, как к вам обращаться'
  if (!/^\+?[\d\s()-]{9,20}$/.test(input.phone.trim())) errors.phone = 'Проверьте номер телефона'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email.trim())) errors.email = 'Проверьте адрес почты'
  if (!input.housing) errors.housing = 'Выберите, где вы живёте'
  if (input.about.trim().length < 20) errors.about = 'Расскажите чуть подробнее, хотя бы пару предложений'
  if (!input.consent) errors.consent = 'Без согласия мы не сможем связаться с вами'
  return errors
}

export function validatePet(input: PetInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!input.name.trim()) errors.name = 'Напишите кличку'
  if (!input.birthDate) errors.birthDate = 'Укажите дату рождения'
  else if (new Date(input.birthDate) > new Date()) errors.birthDate = 'Дата ещё не наступила'
  if (!input.summary.trim()) errors.summary = 'Опишите питомца одной фразой'
  if (!input.story.trim()) errors.story = 'Расскажите историю'
  if (!input.care.trim()) errors.care = 'Напишите о здоровье и уходе'
  return errors
}
