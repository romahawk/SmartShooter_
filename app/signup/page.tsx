'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { createUserWithEmailAndPassword, onAuthStateChanged, updateProfile } from 'firebase/auth'
import { getFirebaseAuth } from '@/lib/firebase/client'
import { ensureProfile } from '@/lib/sessions'
import { getAuthErrorMessage } from '@/lib/auth-errors'

export default function SignupPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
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
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      if (fullName.trim()) {
        await updateProfile(credential.user, { displayName: fullName.trim() })
      }
      await ensureProfile(credential.user)

      router.replace('/')
      router.refresh()
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Unable to create your account.'))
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
          <p className="text-sm text-muted-foreground">Create your account and start logging sessions.</p>
        </div>

        <form onSubmit={handleSubmit} className="premium-card rounded-xl p-5 border flex flex-col gap-4">
          <div>
            <label htmlFor="signup-name" className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-email" className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5 block">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="w-full bg-secondary text-foreground rounded-lg py-3 px-3 border border-border focus:border-primary focus:outline-none"
            />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {message && <p role="status" className="text-sm text-primary">{message}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm uppercase tracking-wider disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Sign Up'}
          </button>

          <p className="text-xs text-muted-foreground text-center">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-semibold">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  )
}
