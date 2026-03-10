import type { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/', label: '首页', icon: '📊' },
  { path: '/bills', label: '账单', icon: '📋' },
  { path: '/add', label: '记账', icon: '➕' },
  { path: '/statistics', label: '统计', icon: '📈' },
  { path: '/settings', label: '设置', icon: '⚙️' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f2f5] to-[#e8ecf1]">
      <main className="pb-20 max-w-md mx-auto">{children}</main>
      <nav className="fixed bottom-0 left-0 right-0 bg-white/70 backdrop-blur-xl border-t border-white/20">
        <div className="max-w-md mx-auto flex justify-around py-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center p-2 text-xs transition-colors ${
                location.pathname === item.path
                  ? 'text-indigo-500 font-semibold'
                  : 'text-gray-500'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
