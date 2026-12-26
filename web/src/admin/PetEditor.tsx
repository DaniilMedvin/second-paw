import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api } from '../api/index.ts'
import { ApiError, type FieldErrors, type PetDetails, type PetInput, type PetStatus } from '../api/types.ts'
import { Field } from '../components/Field.tsx'
import { PET_STATUS_LABEL } from '../utils/labels.ts'
import { useLoad } from '../utils/useLoad.ts'
import { validatePet } from '../utils/validate.ts'

const EMPTY: PetInput = {
  name: '', species: 'dog', sex: 'male', size: 'medium', birthDate: '',
  goodWithKids: false, goodWithDogs: false, goodWithCats: false, summary: '', story: '', care: '',
}

export function PetEditor() {
  const { id } = useParams()
  const { data, error } = useLoad(`pet-${id ?? 'new'}`, async () => (id ? await api.pet(Number(id)) : null))

  if (error) return <p className="notice" role="alert">{error.message}</p>
  if (data === undefined || (data && String(data.id) !== id) || (id && !data)) return null
  return <Editor key={id ?? 'new'} initial={data} />
}

function toInput(pet: PetDetails): PetInput {
  return Object.fromEntries(Object.keys(EMPTY).map((key) => [key, pet[key as keyof PetInput]])) as PetInput
}

function Editor({ initial }: { initial: PetDetails | null }) {
  const [pet, setPet] = useState(initial)
  const [input, setInput] = useState(initial ? toInput(initial) : EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [message, setMessage] = useState('')
  const [isBusy, setBusy] = useState(false)
  const navigate = useNavigate()

  const set = (patch: Partial<PetInput>) => setInput({ ...input, ...patch })

  async function run(work: () => Promise<PetDetails | void>, done: string) {
    setBusy(true)
    setMessage('')
    try {
      const saved = await work()
      if (saved) setPet(saved)
      setMessage(done)
    } catch (e) {
      const known = e instanceof ApiError ? e : new ApiError(500, 'Не получилось сохранить')
      setErrors(known.fields)
      setMessage(known.fields.file ?? known.message)
    } finally {
      setBusy(false)
    }
  }

  function save(event: React.FormEvent) {
    event.preventDefault()
    const found = validatePet(input)
    setErrors(found)
    if (Object.keys(found).length) return setMessage('Проверьте отмеченные поля')
    return run(async () => {
      if (pet) return api.updatePet(pet.id, input)
      const created = await api.createPet(input)
      navigate(`/admin/pets/${created.id}`, { replace: true })
    }, 'Карточка сохранена')
  }

  function remove() {
    if (!pet || !confirm(`Удалить карточку «${pet.name}»? Вместе с ней удалятся фото и все анкеты на этого питомца. Вернуть их будет нельзя.`)) return
    return run(async () => {
      await api.deletePet(pet.id)
      navigate('/admin/pets', { replace: true })
    }, '')
  }

  const choice = <K extends 'species' | 'sex' | 'size'>(name: K, label: string, options: [PetInput[K], string][]) => (
    <fieldset className="field">
      <legend>{label}</legend>
      <div className="segments">
        {options.map(([value, text]) => (
          <label key={value}>
            <input type="radio" name={name} checked={input[name] === value} onChange={() => set({ [name]: value })} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  const flag = (name: 'goodWithKids' | 'goodWithDogs' | 'goodWithCats', label: string) => (
    <label className="check">
      <input type="checkbox" checked={input[name]} onChange={(e) => set({ [name]: e.target.checked })} />
      <span>{label}</span>
    </label>
  )

  return (
    <>
      <div className="section-head">
        <h1>{pet ? pet.name : 'Новый питомец'}</h1>
        {pet && <Link className="link" to={`/pets/${pet.id}`}>Открыть на сайте</Link>}
      </div>
      <p className="admin-message" role="status">{message}</p>

      <div className="editor">
        <form onSubmit={save} noValidate>
          <div className="editor-row">
            <Field label="Кличка" name="name" error={errors.name}>
              {(control) => <input {...control} maxLength={40} value={input.name} onChange={(e) => set({ name: e.target.value })} />}
            </Field>
            <Field label="Дата рождения" name="birthDate" error={errors.birthDate} hint="Примерная тоже подойдёт">
              {(control) => <input {...control} type="date" value={input.birthDate} onChange={(e) => set({ birthDate: e.target.value })} />}
            </Field>
          </div>
          <div className="editor-row">
            {choice('species', 'Вид', [['dog', 'Собака'], ['cat', 'Кошка']])}
            {choice('sex', 'Пол', [['male', 'Мальчик'], ['female', 'Девочка']])}
          </div>
          {choice('size', 'Размер', [['small', 'Маленький'], ['medium', 'Средний'], ['large', 'Большой']])}
          <div className="request-checks">
            {flag('goodWithKids', 'Ладит с детьми')}
            {flag('goodWithDogs', 'С собаками')}
            {flag('goodWithCats', 'С кошками')}
          </div>
          <Field label="Одной фразой" name="summary" error={errors.summary} hint={`${input.summary.length} из 140`}>
            {(control) => <input {...control} maxLength={140} value={input.summary} onChange={(e) => set({ summary: e.target.value })} />}
          </Field>
          <Field label="История" name="story" error={errors.story}>
            {(control) => <textarea {...control} rows={6} maxLength={2000} value={input.story} onChange={(e) => set({ story: e.target.value })} />}
          </Field>
          <Field label="Здоровье и уход" name="care" error={errors.care} hint="Пишите и о сложном: болезнях, лекарствах, расходах">
            {(control) => <textarea {...control} rows={4} maxLength={1000} value={input.care} onChange={(e) => set({ care: e.target.value })} />}
          </Field>
          <button className="button" type="submit" disabled={isBusy}>Сохранить карточку</button>
        </form>

        <aside>
          {!pet && <p>Сначала сохраните карточку, потом здесь появятся фото и статус.</p>}
          {pet && (
            <>
              <fieldset className="field">
                <legend>Статус</legend>
                <div className="segments">
                  {(Object.keys(PET_STATUS_LABEL) as PetStatus[]).map((status) => (
                    <label key={status}>
                      <input
                        type="radio"
                        name="status"
                        disabled={isBusy}
                        checked={pet.status === status}
                        onChange={() => {
                          if (status === 'home' && !confirm('Питомец уже дома? Остальные анкеты на него закроются.')) return
                          run(() => api.setPetStatus(pet.id, status), `Статус: ${PET_STATUS_LABEL[status].toLowerCase()}`)
                        }}
                      />
                      <span>{PET_STATUS_LABEL[status]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field">
                <h2>Фото</h2>
                <ul className="editor-photos">
                  {pet.photos.map((photo, i) => (
                    <li key={photo.id}>
                      <img src={photo.small} alt={`Фото ${i + 1}`} />
                      <div>
                        {i === 0 ? <span>Главное</span> : (
                          <button type="button" className="link" disabled={isBusy} onClick={() => run(() => api.makeMainPhoto(pet.id, photo.id), 'Главное фото изменено')}>Сделать главным</button>
                        )}
                        <button type="button" className="link" disabled={isBusy} onClick={() => confirm('Удалить это фото?') && run(() => api.deletePhoto(pet.id, photo.id), 'Фото удалено')}>Удалить</button>
                      </div>
                    </li>
                  ))}
                </ul>
                <label className="button button-quiet upload">
                  {isBusy ? 'Загружаем…' : 'Добавить фото'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isBusy}
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      e.target.value = ''
                      if (file) run(() => api.addPhoto(pet.id, file), 'Фото добавлено')
                    }}
                  />
                </label>
                <p className="field-note">JPEG, PNG или WebP до 10 МБ. Сожмём сами.</p>
              </div>

              <button type="button" className="link danger" disabled={isBusy} onClick={remove}>Удалить карточку</button>
            </>
          )}
        </aside>
      </div>
    </>
  )
}
