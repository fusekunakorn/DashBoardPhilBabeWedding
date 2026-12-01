import { NavLink } from 'react-router-dom'
import { useDashboard } from '../context/DashboardContext'

const TABS = [
  { to: '/', label: '🥂 รวมคนโสด', countKey: 'singles' as const, end: true },
  { to: '/shop', label: '🛍️ ฝากร้าน', countKey: 'shops' as const, end: false },
  { to: '/wish', label: '💌 อวยพร', countKey: 'wishes' as const, end: false },
]

export function NavTabs() {
  const { data } = useDashboard()

  return (
    <div className="max-w-4xl mx-auto px-4 mt-5 sticky top-2 z-20">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-brand-chip/95 backdrop-blur p-1 shadow-md border border-brand-border-strong">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              [
                'py-2.5 px-2 text-xs sm:text-sm font-semibold rounded-lg transition truncate text-center',
                isActive
                  ? 'bg-brand-green text-white shadow-sm'
                  : 'text-brand-text-soft hover:bg-brand-chip-dark',
              ].join(' ')
            }
          >
            {tab.label} ({data[tab.countKey].length})
          </NavLink>
        ))}
      </div>
    </div>
  )
}
