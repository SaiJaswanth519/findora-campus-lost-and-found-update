'use client'

import { Ellipsis } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  APP_NAV_LINKS,
  MOBILE_PRIMARY_HREFS,
  isNavLinkActive,
  type AppNavLink,
} from '@/lib/navigation'

type MobileNavProps = {
  unreadCount: number
}

export function MobileNav({ unreadCount }: MobileNavProps) {
  const pathname = usePathname()
  const primaryLinks = APP_NAV_LINKS.filter((link) => MOBILE_PRIMARY_HREFS.includes(link.href))
  const secondaryLinks = APP_NAV_LINKS.filter((link) => !MOBILE_PRIMARY_HREFS.includes(link.href))
  const secondaryActive = secondaryLinks.some((link) => isNavLinkActive(pathname, link.href))

  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-6">
        {primaryLinks.map((link) => (
          <li key={link.href}>
            <MobileLink link={link} active={isNavLinkActive(pathname, link.href)} unreadCount={unreadCount} />
          </li>
        ))}
        <li>
          <details className="relative h-full">
            <summary
              className={`flex h-full cursor-pointer list-none flex-col items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden ${
                secondaryActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Ellipsis aria-hidden="true" className="size-5" />
              More
            </summary>
            <ul className="absolute right-0 bottom-full mb-2 flex w-52 flex-col gap-1 rounded-2xl border border-border bg-card p-2 shadow-lg">
              {secondaryLinks.map((link) => (
                <li key={link.href}>
                  <MobileLink
                    link={link}
                    active={isNavLinkActive(pathname, link.href)}
                    unreadCount={unreadCount}
                    variant="menu"
                  />
                </li>
              ))}
            </ul>
          </details>
        </li>
      </ul>
    </nav>
  )
}

type MobileLinkProps = {
  link: AppNavLink
  active: boolean
  unreadCount: number
  variant?: 'tab' | 'menu'
}

function MobileLink({ link, active, unreadCount, variant = 'tab' }: MobileLinkProps) {
  const Icon = link.icon
  const showsUnread = link.href === '/notifications' && unreadCount > 0

  if (variant === 'menu') {
    return (
      <Link
        href={link.href}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          active ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
        }`}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span className="truncate">{link.label}</span>
        {showsUnread ? (
          <span className="ml-auto font-mono text-[11px]">
            {unreadCount > 9 ? '9+' : unreadCount}
            <span className="sr-only"> unread</span>
          </span>
        ) : null}
      </Link>
    )
  }

  return (
    <Link
      href={link.href}
      aria-current={active ? 'page' : undefined}
      className={`relative flex h-full flex-col items-center justify-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
        active ? 'text-primary' : 'text-muted-foreground'
      }`}
    >
      <Icon aria-hidden="true" className="size-5" />
      <span className="max-w-full truncate">{link.label}</span>
      {showsUnread ? (
        <span aria-hidden="true" className="absolute top-2 left-1/2 size-2 rounded-full bg-primary" />
      ) : null}
    </Link>
  )
}
