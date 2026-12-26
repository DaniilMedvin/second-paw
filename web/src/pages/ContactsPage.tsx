import { Loop } from '../components/Loop.tsx'
import { useTitle } from '../utils/useTitle.ts'

export function ContactsPage() {
  useTitle('Контакты')
  return (
    <div className="wrap page contacts">
      <div>
        <h1>Приезжайте или позвоните</h1>
        <dl className="facts">
          <div><dt>Где</dt><dd>Львов, район Брюховичи</dd></div>
          <div><dt>Когда</dt><dd>ежедневно с 11 до 18</dd></div>
          <div><dt>Телефон</dt><dd>+380 00 000 00 00</dd></div>
          <div><dt>Почта</dt><dd><a href="mailto:hello@secondpaw.example">hello@secondpaw.example</a></dd></div>
        </dl>
        <h2>Как добраться</h2>
        <p>Автобусом до конечной в Брюховичах, дальше десять минут пешком вдоль леса. На машине удобнее со стороны города, есть парковка на шесть мест.</p>
        <h2>Нашли животное на улице?</h2>
        <p>Позвоните до того, как везти его к нам. Подскажем, как поймать и не напугать, и проверим, не ищут ли его хозяева.</p>
      </div>
      <Loop name="watch" className="contacts-loop" />
    </div>
  )
}
