import { Link } from 'react-router'
import { isDemo } from '../api/index.ts'
import { Logo } from './Logo.tsx'

export function Footer() {
  return (
    <footer className="footer">
      <svg className="footer-leash" viewBox="0 0 1400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M-60 300C160 220 330 350 560 330S820 230 1010 300s170 210 460 120" />
      </svg>
      <div className="footer-top">
        <div>
          <h2>Приходите в гости</h2>
          <p>Ежедневно с 11 до 18, Львов, район Брюховичи. Анкета для этого не нужна, поводок дадим.</p>
        </div>
        <nav aria-label="Разделы">
          <Link to="/pets">Питомцы</Link>
          <Link to="/adoption">Как забрать домой</Link>
          <Link to="/help">Помочь приюту</Link>
          <Link to="/contacts">Контакты</Link>
        </nav>
        <nav aria-label="Служебное">
          <Link to="/admin">Для сотрудников</Link>
          <Link to="/credits">Авторы фото и видео</Link>
        </nav>
      </div>
      <Logo className="footer-logo" />
      <p className="footer-note">
        Second Paw придуман для портфолио: приют, адрес и телефоны вымышлены.
        {isDemo && ' Анкеты остаются в вашем браузере и никуда не отправляются.'}
      </p>
    </footer>
  )
}
