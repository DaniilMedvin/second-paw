import { NavLink, Route, Routes } from 'react-router'
import { api, isDemo } from '../api/index.ts'
import { Logo } from '../components/Logo.tsx'
import { NotFoundPage } from '../pages/NotFoundPage.tsx'
import { useLoad } from '../utils/useLoad.ts'
import { useTitle } from '../utils/useTitle.ts'
import '../styles/admin.css'
import { LoginPage } from './LoginPage.tsx'
import { PetEditor } from './PetEditor.tsx'
import { PetsPage } from './PetsPage.tsx'
import { RequestsPage } from './RequestsPage.tsx'

export default function AdminApp() {
  useTitle('Админка')
  const { data: me, error, loading, reload } = useLoad('me', () => api.me())

  if (error?.status === 401) return <LoginPage onDone={reload} />
  if (error) {
    return (
      <p className="notice" role="alert">
        {error.message} <button type="button" className="link" onClick={reload}>Повторить</button>
      </p>
    )
  }
  if (!me) return <div className="admin" aria-busy={loading} />

  return (
    <div className="admin">
      <header className="admin-header">
        <a href={import.meta.env.BASE_URL} aria-label="Открыть сайт"><Logo /></a>
        <nav aria-label="Разделы админки">
          <NavLink to="/admin" end>Анкеты</NavLink>
          <NavLink to="/admin/pets">Питомцы</NavLink>
        </nav>
        <button type="button" className="link" onClick={() => api.logout().finally(reload)}>Выйти</button>
      </header>
      {isDemo && <p className="admin-demo">Это демо: изменения видите только вы, они хранятся в вашем браузере.</p>}
      <main>
        <Routes>
          <Route index element={<RequestsPage onExpired={reload} />} />
          <Route path="pets" element={<PetsPage />} />
          <Route path="pets/new" element={<PetEditor />} />
          <Route path="pets/:id" element={<PetEditor />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  )
}
