import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api/index.ts'
import type { PetDetails } from '../api/types.ts'
import { AdoptionForm } from '../components/AdoptionForm.tsx'
import { ageLabel, sexLabel, SIZE_LABEL } from '../utils/labels.ts'
import { useLoad } from '../utils/useLoad.ts'
import { useTitle } from '../utils/useTitle.ts'
import { NotFoundPage } from './NotFoundPage.tsx'

export function PetPage() {
  const id = Number(useParams().id)
  const { data: pet, error, reload } = useLoad(String(id), () => api.pet(id))
  useTitle(pet?.name)

  if (error?.status === 404 || !Number.isInteger(id)) return <NotFoundPage />
  if (error) {
    return (
      <div className="wrap page">
        <p className="notice" role="alert">
          {error.message} <button type="button" className="link" onClick={reload}>Повторить</button>
        </p>
      </div>
    )
  }
  if (!pet) return <div className="wrap page page-loading" aria-busy="true" />
  return <Pet key={pet.id} pet={pet} />
}

function Pet({ pet }: { pet: PetDetails }) {
  const [shown, setShown] = useState(0)
  const photo = pet.photos[shown] ?? pet.photo

  return (
    <>
      <article className="wrap page pet">
        <div className="pet-photos">
          {photo ? (
            <img className="pet-photo" src={photo.large} alt={`${pet.name}, ${sexLabel(pet)}`} />
          ) : (
            <div className="pet-photo pet-card-empty">Фото скоро будет</div>
          )}
          {pet.photos.length > 1 && (
            <div className="pet-thumbs">
              {pet.photos.map((p, i) => (
                <button key={p.id} type="button" aria-label={`Фото ${i + 1}`} aria-pressed={i === shown} onClick={() => setShown(i)}>
                  <img src={p.small} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pet-info">
          <Link className="link" to="/pets">Все питомцы</Link>
          <h1>{pet.name}</h1>
          <p className="pet-summary">{pet.summary}</p>
          <dl className="facts">
            <div><dt>Кто</dt><dd>{sexLabel(pet)}</dd></div>
            <div><dt>Возраст</dt><dd>{ageLabel(pet.birthDate)}</dd></div>
            <div><dt>Размер</dt><dd>{SIZE_LABEL[pet.size]}</dd></div>
            <div><dt>С детьми</dt><dd>{pet.goodWithKids ? 'ладит' : 'лучше без них'}</dd></div>
            <div><dt>С собаками</dt><dd>{pet.goodWithDogs ? 'ладит' : 'не ладит'}</dd></div>
            <div><dt>С кошками</dt><dd>{pet.goodWithCats ? 'ладит' : 'не ладит'}</dd></div>
          </dl>
          <PetAction pet={pet} />
        </div>

        <div className="pet-story">
          <section>
            <h2>История</h2>
            <p>{pet.story}</p>
          </section>
          <section>
            <h2>Здоровье и уход</h2>
            <p>{pet.care}</p>
          </section>
        </div>
      </article>

      {pet.status === 'lookingForHome' && <AdoptionForm pet={pet} />}
    </>
  )
}

function PetAction({ pet }: { pet: PetDetails }) {
  switch (pet.status) {
    case 'lookingForHome':
      return <a className="button" href="#request">Заполнить анкету</a>
    case 'meeting':
      return (
        <p className="pet-status">
          <strong>Сейчас на знакомстве.</strong> Новые анкеты пока не принимаем. Если семья не подойдёт, карточка снова откроется.
        </p>
      )
    case 'home':
      return <p className="pet-status"><strong>Уже дома.</strong> Но другие ещё ждут: <Link to="/pets">посмотрите, кто ищет дом</Link>.</p>
  }
}
