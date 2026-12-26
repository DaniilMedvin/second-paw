import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { PetFilter, PetSummary } from '../api/types.ts'
import { plural } from '../utils/labels.ts'
import { matches, toQuery } from '../utils/petFilter.ts'
import { asset } from '../utils/asset.ts'
import { prefersStill } from '../utils/prefersStill.ts'
import { Loop } from './Loop.tsx'
import { PauseButton } from './PauseButton.tsx'

// Координаты ролика 1600×900, концы уходят за края экрана
const LEASH =
  'M2400 -60C2100 -40 1900 60 1700 230S1400 560 1180 520S960 250 800 270S640 560 420 540S140 250 -80 330S-420 620 -700 520'

export function Hero({ pets }: { pets?: PetSummary[] }) {
  const [filter, setFilter] = useState<PetFilter>({})
  const [isPaused, setPaused] = useState(prefersStill)
  const navigate = useNavigate()
  const waiting = pets?.filter((p) => p.status === 'lookingForHome' && matches(p, filter, new Date())).length

  return (
    <section className="hero">
      <div className="hero-stage">
        {/* Маска прячет ленту за псами; белый фон ролика исчезает при умножении */}
        <svg className="hero-leash" viewBox="0 0 1600 900" aria-hidden="true">
          <mask id="dogs" maskUnits="userSpaceOnUse" x="-1000" y="-600" width="3600" height="1800">
            <rect x="-1000" y="-600" width="3600" height="1800" fill="#fff" />
            <image href={asset('img/hero-mask.webp')} width="1600" height="900" />
          </mask>
          <g mask="url(#dogs)">
            <path pathLength={1} d={LEASH} />
          </g>
        </svg>
        <Loop name="hero" className="hero-video" isPaused={isPaused} />
      </div>
      <PauseButton isPaused={isPaused} onChange={setPaused} />

      <h1>Найдите собаку или&nbsp;кошку, с&nbsp;которой вам по&nbsp;пути</h1>

      <form
        className="finder"
        onSubmit={(event) => {
          event.preventDefault()
          navigate(`/pets${toQuery(filter)}`)
        }}
      >
        <fieldset>
          <legend>Кого ищете</legend>
          <div className="segments">
            {([[undefined, 'Всех'], ['dog', 'Собаку'], ['cat', 'Кошку']] as const).map(([value, label]) => (
              <label key={label}>
                <input type="radio" name="species" checked={filter.species === value} onChange={() => setFilter({ ...filter, species: value })} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="check">
          <input type="checkbox" checked={!!filter.kids} onChange={(e) => setFilter({ ...filter, kids: e.target.checked || undefined })} />
          <span>Дома есть дети</span>
        </label>
        <button className="button" type="submit">
          {waiting === undefined ? 'Показать питомцев' : `Показать ${plural(waiting, 'питомца', 'питомцев', 'питомцев')}`}
        </button>
      </form>
      <p className="hero-place">Приют Second&nbsp;Paw во&nbsp;Львове</p>
    </section>
  )
}
