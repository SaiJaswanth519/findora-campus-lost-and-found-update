import { AuthForm } from '@/components/auth-form'
import { SiteHeader } from '@/components/site-header'
import { getSafeRedirectPath } from '@/lib/navigation'

type SignUpPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { next } = await searchParams

  return (
    <>
      <SiteHeader communityName={null} signedIn={false} />
      <AuthForm mode="sign-up" destination={getSafeRedirectPath(next)} />
    </>
  )
}
