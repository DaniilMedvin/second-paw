import { useState } from 'react'
import { Loop } from './Loop.tsx'

const MOODS = [
  ['walk', 'ждать, когда бросят тарелку'],
  ['scratch', 'когда чешут под подбородком'],
  ['watch', 'следить за порядком'],
  ['hug', 'обниматься без повода'],
  ['company', 'большую компанию'],
] as const

export function Moods() {
  const [active, setActive] = useState<string>('walk')

  return (
    <section className="moods" aria-labelledby="moods-title">
      {MOODS.map(([name]) => (
        <Loop key={name} name={name} isActive={name === active} />
      ))}
      <div className="moods-text">
        <h2 id="moods-title">Кто-то из них любит</h2>
        <div className="moods-list">
          {MOODS.map(([name, label]) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === active}
              onClick={() => setActive(name)}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(name)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
