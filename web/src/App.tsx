import { lazy, Suspense, useEffect } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router'
import { Footer } from './components/Footer.tsx'
import { Header } from './components/Header.tsx'
import { AdoptionPage } from './pages/AdoptionPage.tsx'
import { CatalogPage } from './pages/CatalogPage.tsx'
import { ContactsPage } from './pages/ContactsPage.tsx'
import { CreditsPage } from './pages/CreditsPage.tsx'
import { HelpPage } from './pages/HelpPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { PetPage } from './pages/PetPage.tsx'

// Админку гости не скачивают
const AdminApp = lazy(() => import('./admin/AdminApp.tsx'))

export function App() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <Routes>
      <Route path="/admin/*" element={<Suspense><AdminApp /></Suspense>} />
      <Route element={<Site />}>
        <Route index element={<HomePage />} />
        <Route path="pets" element={<CatalogPage />} />
        <Route path="pets/:id" element={<PetPage />} />
        <Route path="adoption" element={<AdoptionPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="credits" element={<CreditsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

function Site() {
  return (
    <>
      <a className="skip" href="#main">К содержанию</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
