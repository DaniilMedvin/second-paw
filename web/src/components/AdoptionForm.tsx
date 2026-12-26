import { useRef, useState } from 'react'
import { api, isDemo } from '../api/index.ts'
import { ApiError, type AdoptionInput, type FieldErrors, type Housing, type PetDetails } from '../api/types.ts'
import { HOUSING_LABEL } from '../utils/labels.ts'
import { validateAdoption } from '../utils/validate.ts'
import { Field } from './Field.tsx'

const EMPTY: AdoptionInput = { name: '', phone: '', email: '', housing: null, hasKids: false, hasPets: false, about: '', consent: false }

export function AdoptionForm({ pet }: { pet: PetDetails }) {
  const [input, setInput] = useState(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [number, setNumber] = useState<number>()
  const [isSending, setSending] = useState(false)
  const form = useRef<HTMLFormElement>(null)

  const set = (patch: Partial<AdoptionInput>) => {
    setInput({ ...input, ...patch })
    setErrors(Object.fromEntries(Object.entries(errors).filter(([name]) => !(name in patch))))
  }

  const show = (found: FieldErrors) => {
    setErrors(found)
    const first = ['name', 'phone', 'email', 'housing', 'about', 'consent'].find((name) => found[name])
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (isSending) return
    setMessage('')
    const found = validateAdoption(input)
    if (Object.keys(found).length) return show(found)

    setSending(true)
    try {
      setNumber((await api.apply(pet.id, input)).number)
    } catch (error) {
      const known = error instanceof ApiError ? error : new ApiError(500, 'Что-то сломалось у нас. Попробуйте ещё раз.')
      setMessage(known.message)
      show(known.fields)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="request" id="request" aria-labelledby="request-title">
      <div className="request-intro">
        <h2 id="request-title">Анкета на знакомство: {pet.name}</h2>
        <p>Правильных ответов нет. Нам важно понять, как вы живёте, и вместе решить, будет ли вам хорошо друг с другом.</p>
        {pet.photo && <img src={pet.photo.small} alt="" loading="lazy" />}
      </div>

      {number !== undefined ? (
        <div className="request-done" role="status">
          <h3>Анкета № {number} у нас</h3>
          <p>Позвоним в течение двух дней с 11 до 18. А пока подумайте, что хотите спросить: про характер, привычки, расходы.</p>
          {isDemo && <p>Это демо: анкета сохранилась только в вашем браузере. Её можно <a href={`${import.meta.env.BASE_URL}admin`}>разобрать в админке</a>.</p>}
        </div>
      ) : (
        <form className="request-form" ref={form} noValidate onSubmit={submit}>
          <Field label="Как к вам обращаться" name="name" error={errors.name}>
            {(control) => <input {...control} autoComplete="name" maxLength={80} value={input.name} onChange={(e) => set({ name: e.target.value })} />}
          </Field>
          <Field label="Телефон" name="phone" error={errors.phone}>
            {(control) => <input {...control} type="tel" autoComplete="tel" maxLength={20} placeholder="+380" value={input.phone} onChange={(e) => set({ phone: e.target.value })} />}
          </Field>
          <Field label="Почта" name="email" error={errors.email}>
            {(control) => <input {...control} type="email" autoComplete="email" maxLength={120} value={input.email} onChange={(e) => set({ email: e.target.value })} />}
          </Field>

          <fieldset className="field" data-error={errors.housing ? true : undefined} aria-describedby={errors.housing ? 'housing-note' : undefined}>
            <legend>Где вы живёте</legend>
            <div className="segments">
              {(Object.keys(HOUSING_LABEL) as Housing[]).map((value) => (
                <label key={value}>
                  <input type="radio" name="housing" checked={input.housing === value} onChange={() => set({ housing: value })} />
                  <span>{HOUSING_LABEL[value]}</span>
                </label>
              ))}
            </div>
            {errors.housing && <p className="field-note" id="housing-note">{errors.housing}</p>}
          </fieldset>

          <div className="request-checks">
            <label className="check">
              <input type="checkbox" checked={input.hasKids} onChange={(e) => set({ hasKids: e.target.checked })} />
              <span>Дома есть дети</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={input.hasPets} onChange={(e) => set({ hasPets: e.target.checked })} />
              <span>Есть другие животные</span>
            </label>
          </div>

          <Field label="Расскажите о себе" name="about" error={errors.about} hint="Кто живёт дома, сколько вы бываете на работе, были ли у вас животные">
            {(control) => <textarea {...control} rows={5} maxLength={1500} value={input.about} onChange={(e) => set({ about: e.target.value })} />}
          </Field>

          <div className="field" data-error={errors.consent ? true : undefined}>
            <label className="check">
              <input type="checkbox" name="consent" checked={input.consent} aria-describedby={errors.consent ? 'consent-note' : undefined} onChange={(e) => set({ consent: e.target.checked })} />
              <span>Можно хранить мои контакты, чтобы связаться по этой анкете</span>
            </label>
            {errors.consent && <p className="field-note" id="consent-note">{errors.consent}</p>}
          </div>

          {message && <p className="notice" role="alert">{message}</p>}
          <button className="button" type="submit" disabled={isSending}>{isSending ? 'Отправляем…' : 'Отправить анкету'}</button>
        </form>
      )}
    </section>
  )
}
