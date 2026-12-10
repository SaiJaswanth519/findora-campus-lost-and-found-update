'use client'

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { APP_NAV_LINKS, isNavLinkActive } from '@/lib/navigation'

type AppSidebarProps = {
  unreadCount: number
}

export function AppSidebar({ unreadCount }: AppSidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      aria-label="Sidebar"
      className={`sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-card/40 p-3 transition-[width] duration-200 md:flex motion-reduce:transition-none ${collapsed ? 'w-16' : 'w-60'}`}
    >
      <div className={`flex ${collapsed ? 'justify-center' : 'justify-end'}`}>
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
          aria-controls="sidebar-nav"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden="true" className="size-5" />
          ) : (
            <PanelLeftClose aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      <nav aria-label="Primary" id="sidebar-nav">
        <ul className="flex flex-col gap-1">
          {APP_NAV_LINKS.map((link) => {
            const active = isNavLinkActive(pathname, link.href)
            const Icon = link.icon
            const showsUnread = link.href === '/notifications' && unreadCount > 0

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  aria-label={collapsed ? link.label : undefined}
                  className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
                    active
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  } ${collapsed ? 'justify-center' : ''}`}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  {collapsed ? null : <span className="truncate">{link.label}</span>}
                  {showsUnread && !collapsed ? (
                    <span className="ml-auto rounded-full bg-background px-2 py-0.5 font-mono text-[11px] text-foreground">
                      {unreadCount > 9 ? '9+' : unreadCount}
                      <span className="sr-only"> unread</span>
                    </span>
                  ) : null}
                  {showsUnread && collapsed ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 size-2 rounded-full bg-primary"
                    />
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
