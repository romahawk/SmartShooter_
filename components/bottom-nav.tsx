'use client'

import { ClipboardList, BarChart3, Home, Plus, Trophy, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Tab = 'dashboard' | 'log' | 'history' | 'analytics' | 'profile' | 'guide'

const tabs: { id: Exclude<Tab, 'guide'>; label: string; icon: typeof ClipboardList }[] = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'history', label: 'Sessions', icon: Trophy },
  { id: 'log', label: 'Log', icon: Plus },
  { id: 'analytics', label: 'Progress', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
]

const sideTabs = tabs.filter((tab) => tab.id !== 'log')

export function BottomNav({
  activeTab,
  onTabChange,
}: {
  activeTab: Tab
  onTabChange: (tab: Tab) => void
}) {
  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-border-strong bg-card/95 shadow-card backdrop-blur-md md:hidden"
        role="tablist"
        aria-label="Main navigation"
      >
        <div className="grid grid-cols-5 items-end px-3 pt-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id
            const isLog = id === 'log'

            if (isLog) {
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={isActive}
                  aria-label="Log session"
                  onClick={() => onTabChange(id)}
                  className="flex flex-col items-center gap-1 text-primary"
                >
                  <span
                    className={cn(
                      'mb-1 flex size-14 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-primary-glow transition-transform active:scale-95',
                      isActive && 'ring-2 ring-primary/40',
                    )}
                  >
                    <Icon className="w-6 h-6" strokeWidth={2.75} />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider">Log</span>
                </button>
              )
            }

            return (
              <button
                key={id}
                role="tab"
                aria-selected={isActive}
                aria-label={label}
                onClick={() => onTabChange(id)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.5} />
                <span className={cn('text-[9px] font-bold uppercase tracking-wider', isActive && 'text-primary')}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <nav
        className="premium-card fixed left-[calc(50%-28rem)] top-1/2 z-40 hidden -translate-y-1/2 rounded-2xl border p-2 backdrop-blur-md md:block"
        role="tablist"
        aria-label="Desktop navigation"
      >
        <div className="flex flex-col gap-2">
          <button
            role="tab"
            aria-selected={activeTab === 'log'}
            aria-label="Log session"
            onClick={() => onTabChange('log')}
            className={cn(
              'mb-1 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-primary-glow transition-transform active:scale-95',
              activeTab === 'log' && 'ring-2 ring-primary/40',
            )}
          >
            <Plus className="w-5 h-5" strokeWidth={2.75} />
          </button>
          {sideTabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              role="tab"
              aria-selected={isActive}
              aria-label={label}
              onClick={() => onTabChange(id)}
              className={cn(
                'group relative flex size-12 items-center justify-center rounded-xl transition-colors',
                isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-lg border border-border bg-card px-2 py-1 text-xs font-semibold text-foreground shadow-card group-hover:block">
                {label}
              </span>
            </button>
          )
        })}
        </div>
      </nav>
    </>
  )
}
