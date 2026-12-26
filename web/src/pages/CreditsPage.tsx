import photos from '../data/photos.json'
import videos from '../data/videos.json'
import { useTitle } from '../utils/useTitle.ts'

export function CreditsPage() {
  useTitle('Авторы фото и видео')
  return (
    <div className="wrap page credits">
      <h1>Авторы фото и видео</h1>
      <p className="lead">Снимки уменьшены и сохранены в другом формате, часть кадра может быть обрезана.</p>
      <h2>Фото, Wikimedia Commons</h2>
      <ul>
        {photos.map((p) => (
          <li key={p.page}>
            {p.subject}: <a href={p.page}>{p.title}</a>, {p.author}, <a href={p.licenseUrl}>{p.license}</a>
          </li>
        ))}
      </ul>
      <h2>Видео, Mixkit</h2>
      <p>Лицензия <a href="https://mixkit.co/license/#videoFree">Mixkit Stock Video Free License</a>.</p>
      <ul>
        {videos.map((v) => <li key={v.page}><a href={v.page}>{v.subject}</a></li>)}
      </ul>
    </div>
  )
}
