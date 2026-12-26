import { Link } from 'react-router'
import { api } from '../api/index.ts'
import { ageLabel, PET_STATUS_LABEL, sexLabel } from '../utils/labels.ts'
import { useLoad } from '../utils/useLoad.ts'

export function PetsPage() {
  const { data: pets, error } = useLoad('admin-pets', () => api.pets())

  return (
    <>
      <div className="section-head">
        <h1>Питомцы</h1>
        <Link className="button" to="/admin/pets/new">Добавить питомца</Link>
      </div>
      {error && <p className="notice" role="alert">{error.message}</p>}
      <ul className="admin-pets">
        {pets?.map((pet) => (
          <li key={pet.id}>
            <Link to={`/admin/pets/${pet.id}`}>
              {pet.photo ? <img src={pet.photo.small} alt="" loading="lazy" /> : <span className="admin-nophoto" />}
              <strong>{pet.name}</strong>
              <span>{sexLabel(pet)}, {ageLabel(pet.birthDate)}</span>
              <span className="status" data-status={pet.status}>{PET_STATUS_LABEL[pet.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
