'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

type AuthFormProps = {
  mode: 'login' | 'sign-up'
  destination: string
}

const inputClassName =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export function AuthForm({ mode, destination }: AuthFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const isLogin = mode === 'login'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    setIsSubmitting(true)
    setErrorMessage(null)
    const supabase = createClient()

    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      setIsSubmitting(false)
      if (error) {
        setErrorMessage(
          error.code === 'email_not_confirmed'
            ? 'Confirm your email first, then sign in.'
            : 'Invalid email or password. Please try again.',
        )
        return
      }
      router.push(destination)
      router.refresh()
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
          `${window.location.origin}/auth/callback`,
      },
    })
    setIsSubmitting(false)
    if (error) {
      setErrorMessage(
        error.code === 'weak_password'
          ? error.message
          : error.code === 'over_email_send_rate_limit'
            ? 'Too many attempts. Please wait a moment and try again.'
            : 'We could not create your account. Try a different email or password.',
      )
      return
    }
    if (data.session) {
      router.push(destination)
      router.refresh()
      return
    }
    setNeedsConfirmation(true)
  }

  if (needsConfirmation) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Check your email</h1>
        <p className="text-pretty text-muted-foreground">
          We sent a confirmation link. Open it to finish creating your account,
          then sign in.
        </p>
        <Link
          href={`/auth/login?next=${encodeURIComponent(destination)}`}
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Go to sign in
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          {isLogin ? 'Welcome back' : 'Join your campus'}
        </p>
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
          {isLogin ? 'Sign in to FINDORA' : 'Create your account'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={inputClassName}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            minLength={isLogin ? undefined : 8}
            className={inputClassName}
          />
          {isLogin ? null : (
            <p className="text-xs text-muted-foreground">Use at least 8 characters.</p>
          )}
        </div>

        {errorMessage ? (
          <p role="alert" className="rounded-xl border border-primary/40 bg-primary/10 px-4 py-3 text-sm">
            {errorMessage}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="h-11" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait...' : isLogin ? 'Sign in' : 'Create account'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        {isLogin ? 'New here? ' : 'Already have an account? '}
        <Link
          href={`${isLogin ? '/auth/sign-up' : '/auth/login'}?next=${encodeURIComponent(destination)}`}
          className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          {isLogin ? 'Create an account' : 'Sign in'}
        </Link>
      </p>
    </main>
  )
}
