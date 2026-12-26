import { useSearchParams } from 'react-router'
import { api } from '../api/index.ts'
import type { PetFilter } from '../api/types.ts'
import { PetCard } from '../components/PetCard.tsx'
import { plural } from '../utils/labels.ts'
import { parseFilter, toQuery } from '../utils/petFilter.ts'
import { useLoad } from '../utils/useLoad.ts'
import { useTitle } from '../utils/useTitle.ts'

const GROUPS = [
  ['species', 'Вид', [['dog', 'Собаки'], ['cat', 'Кошки']]],
  ['age', 'Возраст', [['young', 'До года'], ['adult', 'От 1 до 8'], ['senior', 'Старше 8']]],
  ['size', 'Размер', [['small', 'Маленький'], ['medium', 'Средний'], ['large', 'Большой']]],
] as const

export function CatalogPage() {
  useTitle('Питомцы')
  const [params, setParams] = useSearchParams()
  const filter = parseFilter(params)
  const query = toQuery(filter)
  const { data: pets, error, loading, reload } = useLoad(query, () => api.pets(filter))

  const change = (next: PetFilter) => setParams(toQuery({ ...filter, ...next }), { preventScrollReset: true })
  const waiting = pets?.filter((p) => p.status === 'lookingForHome').length ?? 0

  return (
    <div className="wrap page">
      <h1>Кто сейчас в приюте</h1>

      <form className="filters" aria-label="Фильтры" onSubmit={(e) => e.preventDefault()}>
        {GROUPS.map(([name, title, options]) => (
          <fieldset key={name}>
            <legend>{title}</legend>
            <div className="segments">
              {[[undefined, 'Любой'] as const, ...options].map(([value, label]) => (
                <label key={label}>
                  <input type="radio" name={name} checked={filter[name] === value} onChange={() => change({ [name]: value })} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <label className="check">
          <input type="checkbox" checked={!!filter.kids} onChange={(e) => change({ kids: e.target.checked || undefined })} />
          <span>Дружит с детьми</span>
        </label>
      </form>

      <div className="catalog-count" aria-live="polite">
        {pets && !error && <p>{waiting ? `${plural(waiting, 'питомец ищет', 'питомца ищут', 'питомцев ищут')} дом` : 'Никто не ищет дом с такими условиями'}</p>}
        {query && <button type="button" className="link" onClick={() => setParams('')}>Сбросить фильтры</button>}
      </div>

      {error && (
        <p className="notice" role="alert">
          {error.message} <button type="button" className="link" onClick={reload}>Повторить</button>
        </p>
      )}
      {pets?.length === 0 && (
        <div className="empty">
          <h2>Такого питомца сейчас нет</h2>
          <p>Попробуйте убрать размер или возраст. Новые собаки и кошки появляются почти каждую неделю.</p>
          <button className="button" type="button" onClick={() => setParams('')}>Показать всех</button>
        </div>
      )}
      <div className="catalog" data-loading={loading || undefined}>
        {pets?.map((pet) => <PetCard key={pet.id} pet={pet} />)}
      </div>
    </div>
  )
}
