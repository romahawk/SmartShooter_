'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase/client'
import { getAuthErrorMessage } from '@/lib/auth-errors'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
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
    setMessage('')

    try {
      const auth = getFirebaseAuth()
      await signInWithEmailAndPassword(auth, email, password)
      router.replace('/')
      router.refresh()
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Unable to log in.'))
    } finally {
      setLoading(false)
    }
  }

  async function handlePasswordReset() {
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your email above, then tap "Forgot password?" again.')
      return
    }

    try {
      await sendPasswordResetEmail(getFirebaseAuth(), email.trim())
      setMessage('If an account exists for that email, a reset link is on its way.')
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Unable to send a reset email.'))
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

        <form onSubmit={handleSubmit} className="premium-card rounded-xl p-5 border flex flex-col gap-4">
          <div>
            <label htmlFor="login-email" className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handlePasswordReset}
            className="-mt-2 self-end text-xs font-semibold text-primary"
          >
            Forgot password?
          </button>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="text-sm text-primary">{message}</p>}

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
