import {
  Bell,
  Bookmark,
  FileText,
  House,
  MapPin,
  Search,
  Settings,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type AppNavLink = {
  href: string
  label: string
  icon: LucideIcon
}

export const APP_NAV_LINKS: readonly AppNavLink[] = [
  { href: '/', label: 'Home', icon: House },
  { href: '/explore', label: 'Explore', icon: Search },
  { href: '/map', label: 'Campus map', icon: MapPin },
  { href: '/saved', label: 'Saved', icon: Bookmark },
  { href: '/my-posts', label: 'My posts', icon: FileText },
  { href: '/community', label: 'Community', icon: Users },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/profile#settings', label: 'Settings', icon: Settings },
]

export const MOBILE_PRIMARY_HREFS: readonly string[] = [
  '/',
  '/explore',
  '/map',
  '/saved',
  '/profile',
]

export function isNavLinkActive(pathname: string, href: string): boolean {
  if (href.includes('#')) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function getSafeRedirectPath(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/'
  }
  return value
}
