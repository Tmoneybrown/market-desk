import { NavLink } from 'react-router-dom'
import { BookOpen, CandlestickChart, LayoutDashboard, LineChart, Radar } from 'lucide-react'

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/scan', label: 'Stock Scan', icon: Radar },
  { to: '/positions', label: 'Positions', icon: CandlestickChart },
  { to: '/live', label: 'Live Tracker', icon: LineChart },
  { to: '/playbook', label: 'Playbook Vault', icon: BookOpen },
]

export function Sidebar() {
  return (
    <>
      <aside className="hidden w-[88px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--rail)] md:flex">
        <div className="flex h-16 items-center justify-center border-b border-[var(--border)]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <CandlestickChart size={20} />
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `halo flex flex-col items-center gap-1 rounded-xl border border-transparent px-1 py-3 text-[10px] leading-tight ${
                  isActive ? 'is-selected bg-[var(--accent-soft)] text-[var(--accent-text)]' : 'text-[var(--muted)] hover:bg-[var(--card-2)] hover:text-[var(--text)]'
                }`
              }
            >
              <item.icon size={18} />
              <span className="text-center">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--card)] md:hidden">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
              className={({ isActive }) =>
                `halo flex flex-col items-center gap-1 border border-transparent py-2 text-[10px] ${isActive ? 'is-selected text-[var(--accent-text)]' : 'text-[var(--muted)]'}`
              }
          >
            <item.icon size={16} />
            {item.label.split(' ')[0]}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
