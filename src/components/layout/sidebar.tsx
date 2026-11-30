'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useUi } from '@/lib/ui-store';
import { cn } from '@/lib/utils/cn';
import { isActive, NAV_GROUPS } from './nav';
import { Logo } from './logo';

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          {!collapsed && <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{group.label}</p>}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                      active && 'bg-muted font-medium text-foreground',
                      collapsed && 'justify-center',
                    )}
                  >
                    <item.icon className={cn('size-4 shrink-0', active && 'text-accent')} aria-hidden />
                    {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Sidebar() {
  const { sidebarCollapsed: collapsed, toggleSidebar, mobileNavOpen, setMobileNav } = useUi();
  return (
    <>
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card md:flex',
          collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
        )}
      >
        <div className={cn('flex h-topbar items-center border-b px-4', collapsed && 'justify-center px-0')}>
          <Link href="/" aria-label="Command Center">
            <Logo compact={collapsed} />
          </Link>
        </div>
        <NavLinks collapsed={collapsed} />
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex items-center gap-2 border-t px-4 py-3 text-xs text-muted-foreground hover:text-foreground"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="mx-auto size-4" /> : <><PanelLeftClose className="size-4" /> Collapse</>}
        </button>
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-background/70" onClick={() => setMobileNav(false)} />
          <aside className="relative flex h-full w-sidebar flex-col border-r bg-card shadow-lg">
            <div className="flex h-topbar items-center border-b px-4">
              <Logo />
            </div>
            <NavLinks collapsed={false} onNavigate={() => setMobileNav(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
