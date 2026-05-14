'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    try {
      const auth = getFirebaseAuth()
      if (auth.currentUser) {
        router.replace('/')
        return
      }

      return onAuthStateChanged(auth, (user) => {
        if (user) router.replace('/')
      })
    } catch {
      return
    }
  }, [router])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const auth = getFirebaseAuth()
      await signInWithEmailAndPassword(auth, email, password)
      router.replace('/')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to log in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background max-w-md mx-auto flex items-center px-5">
      <div className="w-full">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-bold tracking-tight">SmartShooter</h1>
          </div>
          <p className="text-sm text-muted-foreground">Log in to track your shooting work.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-xl p-5 border border-border flex flex-col gap-4">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Email
            </label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Password
            </label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>

          <p className="text-xs text-muted-foreground text-center">
            New here?{' '}
            <Link href="/signup" className="text-primary font-semibold">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}
