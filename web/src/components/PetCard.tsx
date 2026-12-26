import { Link } from 'react-router'
import type { PetSummary } from '../api/types.ts'
import { PET_STATUS_LABEL, shortFacts } from '../utils/labels.ts'

export function PetCard({ pet, isLarge = false }: { pet: PetSummary; isLarge?: boolean }) {
  return (
    <Link className="pet-card" to={`/pets/${pet.id}`} data-status={pet.status}>
      <div className="pet-card-photo">
        {pet.photo ? (
          <img
            src={pet.photo.small}
            srcSet={`${pet.photo.small} 800w, ${pet.photo.large} 1600w`}
            sizes={isLarge ? '(max-width: 760px) 100vw, 50vw' : '(max-width: 760px) 50vw, 25vw'}
            alt=""
            loading="lazy"
          />
        ) : (
          <span className="pet-card-empty">Фото скоро будет</span>
        )}
        {pet.status !== 'lookingForHome' && <span className="tag">{PET_STATUS_LABEL[pet.status]}</span>}
      </div>
      <h3>{pet.name}</h3>
      <p>{shortFacts(pet)}</p>
    </Link>
  )
}
