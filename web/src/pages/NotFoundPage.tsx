import { Link } from 'react-router'
import { useTitle } from '../utils/useTitle.ts'

export function NotFoundPage() {
  useTitle('Страница не нашлась')
  return (
    <div className="wrap page empty">
      <h1>Эта страница убежала</h1>
      <p>Возможно, питомца уже забрали или в адресе опечатка.</p>
      <Link className="button" to="/pets">Посмотреть питомцев</Link>
    </div>
  )
}
