'use client'

import { useState } from 'react'
import { BottomNav, type Tab } from '@/components/bottom-nav'
import { LogSession } from '@/components/log-session'
import { Analytics } from '@/components/analytics'
import { Insights } from '@/components/insights'
import { Profile } from '@/components/profile'

export default function SmartShooterApp() {
  const [activeTab, setActiveTab] = useState<Tab>('log')

  return (
    <div className="min-h-screen bg-background max-w-md mx-auto relative">
      {/* Status Bar Spacer */}
      <div className="h-[env(safe-area-inset-top)]" />

      <main role="tabpanel">
        {activeTab === 'log' && <LogSession />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'insights' && <Insights />}
        {activeTab === 'profile' && <Profile />}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}
