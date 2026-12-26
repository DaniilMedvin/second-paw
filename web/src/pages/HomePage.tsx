import { Link } from 'react-router'
import { api } from '../api/index.ts'
import { Hero } from '../components/Hero.tsx'
import { Honest } from '../components/Honest.tsx'
import { Moods } from '../components/Moods.tsx'
import { Path } from '../components/Path.tsx'
import { PetCard } from '../components/PetCard.tsx'
import { STEPS } from '../data/steps.ts'
import { asset } from '../utils/asset.ts'
import { useLoad } from '../utils/useLoad.ts'
import { useTitle } from '../utils/useTitle.ts'

export function HomePage() {
  useTitle()
  const { data: pets, error, reload } = useLoad('pets', () => api.pets())
  const fresh = pets?.filter((p) => p.status === 'lookingForHome').slice(0, 6)

  return (
    <>
      <Hero pets={pets} />

      <section className="wrap section">
        <div className="section-head">
          <h2>Сейчас ищут дом</h2>
          <Link className="button button-quiet" to="/pets">Все питомцы</Link>
        </div>
        {error && (
          <p className="notice" role="alert">
            {error.message} <button type="button" className="link" onClick={reload}>Повторить</button>
          </p>
        )}
        <div className="fresh">
          {fresh?.map((pet, i) => <PetCard key={pet.id} pet={pet} isLarge={i === 0 || i === 5} />)}
        </div>
      </section>

      <Moods />

      <section className="wrap section">
        <h2 className="path-title">Как питомец попадает домой</h2>
        <Path steps={STEPS} />
      </section>

      <Honest pets={pets} />

      <section className="wrap section window">
        <img
          src={asset('img/window-960.webp')}
          srcSet={`${asset('img/window-960.webp')} 960w, ${asset('img/window-1920.webp')} 1920w`}
          sizes="(max-width: 760px) 100vw, 60vw"
          alt="Кошка сидит на подоконнике деревянного дома"
          loading="lazy"
        />
        <div>
          <h2>Пока не готовы забрать?</h2>
          <p>Погуляйте с собакой в субботу, привезите корм или возьмите котёнка на пару недель, пока он не подрастёт.</p>
          <Link className="button" to="/help">Чем помочь приюту</Link>
        </div>
      </section>
    </>
  )
}
