import { Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { NavTabs } from './components/NavTabs'
import { DashboardProvider } from './context/DashboardContext'
import { ShopsPage } from './pages/ShopsPage'
import { SinglesPage } from './pages/SinglesPage'
import { WishesPage } from './pages/WishesPage'

export default function App() {
  return (
    <DashboardProvider>
      <div className="pb-16 min-h-screen">
        <Header />
        <NavTabs />
        <main className="max-w-4xl mx-auto px-4 mt-6">
          <Routes>
            <Route path="/" element={<SinglesPage />} />
            <Route path="/shop" element={<ShopsPage />} />
            <Route path="/wish" element={<WishesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </DashboardProvider>
  )
}
