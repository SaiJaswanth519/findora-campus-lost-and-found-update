import { AuthForm } from '@/components/auth-form'
import { SiteHeader } from '@/components/site-header'
import { getSafeRedirectPath } from '@/lib/navigation'

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams

  return (
    <>
      <SiteHeader communityName={null} accountEmail={null} unreadCount={0} />
      <AuthForm mode="login" destination={getSafeRedirectPath(next)} />
    </>
  )
}
