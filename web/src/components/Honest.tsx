import { Link } from 'react-router'
import type { PetSummary } from '../api/types.ts'

const FACTS = [
  ['Барон', 'живёт с одним глазом. Протез раз в день нужно протирать.'],
  ['Граф', 'каждый день пьёт таблетку для суставов. Это около 600 гривен в месяц.'],
  ['Клякса', 'не уживается с другими кошками. Мы пробовали трижды.'],
] as const

export function Honest({ pets }: { pets?: PetSummary[] }) {
  return (
    <section className="honest">
      <h2>Сначала расскажем о сложном</h2>
      <p>Болезни, привычки и страхи пишем прямо в карточке. Лучше узнать о них до знакомства, чем через неделю после.</p>
      <ul>
        {FACTS.map(([name, fact]) => {
          const pet = pets?.find((p) => p.name === name)
          if (pets && !pet) return null
          return (
            <li key={name}>
              {pet?.photo && <img src={pet.photo.small} alt="" loading="lazy" />}
              <span>
                {pet ? <Link to={`/pets/${pet.id}`}>{name}</Link> : name} {fact}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
