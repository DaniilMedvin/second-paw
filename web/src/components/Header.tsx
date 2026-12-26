import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { isDemo } from '../api/index.ts'
import { Logo } from './Logo.tsx'

const LINKS = [
  ['/pets', 'Питомцы'],
  ['/adoption', 'Как забрать домой'],
  ['/help', 'Помочь приюту'],
  ['/contacts', 'Контакты'],
] as const

export function Header() {
  const [isHidden, setHidden] = useState(false)
  const [isScrolled, setScrolled] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()

  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 40)
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > 200)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => menu.current?.close(), [pathname])

  return (
    <header className="header" data-hidden={isHidden || undefined} data-scrolled={isScrolled || undefined}>
      <nav className="header-links" aria-label="Основное меню">
        {LINKS.map(([to, label]) => (
          <NavLink key={to} to={to}>{label}</NavLink>
        ))}
      </nav>
      <Link className="header-logo" to="/" aria-label="Second Paw, на главную">
        <Logo />
      </Link>
      <div className="header-side">
        {/* В демо админка на виду, в полной версии ссылка только в подвале */}
        {isDemo && <Link to="/admin">Админка</Link>}
        <Link className="button" to="/pets">Выбрать питомца</Link>
      </div>
      <button className="header-burger" type="button" aria-label="Открыть меню" onClick={() => menu.current?.showModal()}>
        <span /><span />
      </button>

      <dialog className="menu" ref={menu} aria-label="Меню">
        <button className="menu-close" type="button" onClick={() => menu.current?.close()}>Закрыть</button>
        <nav aria-label="Мобильное меню">
          {LINKS.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => menu.current?.close()}>{label}</Link>
          ))}
          {isDemo && <Link to="/admin">Админка</Link>}
        </nav>
      </dialog>
    </header>
  )
}
