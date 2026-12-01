import { useDashboard } from '../context/DashboardContext'

export function Header() {
  const { data } = useDashboard()
  const coupleNames = data.settings.coupleNames || 'Nonthapon & Kunakorn'
  const tagline = data.settings.tagline || 'รวมคนโสด • ฝากร้าน • คำอวยพรบ่าวสาว'

  return (
    <header className="bg-brand-green text-brand-bg py-6 px-4 text-center shadow-md">
      <p className="text-xs uppercase tracking-widest text-brand-subtext">Wedding Community Board</p>
      <h1 className="text-2xl font-semibold tracking-wide mt-1">{coupleNames}</h1>
      <p className="text-xs sm:text-sm text-brand-subtext mt-1">{tagline}</p>
    </header>
  )
}
