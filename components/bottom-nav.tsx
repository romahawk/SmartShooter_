'use client'

import { ClipboardList, BarChart3, Home, Trophy, User } from 'lucide-react'

export type Tab = 'dashboard' | 'log' | 'history' | 'analytics' | 'profile'

const tabs: { id: Tab; label: string; icon: typeof ClipboardList }[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'log', label: 'Log', icon: ClipboardList },
  { id: 'history', label: 'Activities', icon: Trophy },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
]

export function BottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-border"
      role="tablist"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              role="tab"
              aria-selected={isActive}
              aria-label={label}
              onClick={() => onTabChange(id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors ${
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.5} />
              <span className={`text-[10px] font-semibold uppercase tracking-wider ${isActive ? 'text-primary' : ''}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
