import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import type { IconType as LucideIcon } from 'react-icons'
import { LuBedDouble as BedDouble, LuBell as Bell, LuBookOpen as BookOpen, LuCalendarDays as CalendarDays, LuChevronLeft as ChevronLeft, LuClipboardList as ClipboardList, LuCreditCard as CreditCard, LuDoorOpen as DoorOpen, LuFileSpreadsheet as FileBarChart, LuGlobe as Globe, LuImage as Image, LuLayoutDashboard as LayoutDashboard, LuLogOut as LogOut, LuMenu as Menu, LuMoon as Moon, LuReceipt as Receipt, LuScrollText as ScrollText, LuSearch as Search, LuSettings as Settings, LuSparkles as Sparkles, LuSun as Sun, LuTag as Tag, LuUserCog as UserCog, LuUsers as Users, LuWand as Wand2, LuWrench as Wrench } from 'react-icons/lu'
import { useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/lib/auth'
import { api } from '@/lib/api'
import { useGet, useAct } from '@/lib/hooks'
import { Seo } from '@/components/Seo'
import { fmtDateTime } from '@/lib/utils'

const NAV: { to: string; label: string; icon: LucideIcon; perm: string; group: string }[] = [
  { to: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard.view', group: 'Overview' },
  { to: 'reservations', label: 'Reservations', icon: BookOpen, perm: 'reservations.view', group: 'Front desk' },
  { to: 'calendar', label: 'Availability', icon: CalendarDays, perm: 'availability.view', group: 'Front desk' },
  { to: 'front-desk', label: 'Check-in / out', icon: DoorOpen, perm: 'checkin.manage', group: 'Front desk' },
  { to: 'guests', label: 'Guests', icon: Users, perm: 'guests.view', group: 'Front desk' },
  { to: 'rooms', label: 'Rooms & categories', icon: BedDouble, perm: 'rooms.view', group: 'Hotel' },
  { to: 'event-venues', label: 'Event venues', icon: CalendarDays, perm: 'rooms.view', group: 'Events' },
  { to: 'event-bookings', label: 'Event bookings', icon: ClipboardList, perm: 'reservations.view', group: 'Events' },
  { to: 'housekeeping', label: 'Housekeeping', icon: Sparkles, perm: 'housekeeping.view', group: 'Hotel' },
  { to: 'maintenance', label: 'Maintenance', icon: Wrench, perm: 'maintenance.manage', group: 'Hotel' },
  { to: 'payments', label: 'Payments', icon: CreditCard, perm: 'payments.view', group: 'Finance' },
  { to: 'refunds', label: 'Refunds', icon: Receipt, perm: 'refunds.view', group: 'Finance' },
  { to: 'pricing', label: 'Pricing & offers', icon: Tag, perm: 'pricing.manage', group: 'Finance' },
  { to: 'reports', label: 'Reports', icon: FileBarChart, perm: 'reports.operational', group: 'Finance' },
  { to: 'website', label: 'Website content', icon: Globe, perm: 'website.manage', group: 'Website' },
  { to: 'media', label: 'Media library', icon: Image, perm: 'media.manage', group: 'Website' },
  { to: 'staff', label: 'Staff', icon: UserCog, perm: 'staff.manage', group: 'Admin' },
  { to: 'audit-logs', label: 'Audit logs', icon: ScrollText, perm: 'audit.view', group: 'Admin' },
  { to: 'settings', label: 'Settings', icon: Settings, perm: 'hotel.manage', group: 'Admin' },
]
const SUPER = [
  { to: 'dashboard', label: 'System overview', icon: LayoutDashboard }, { to: 'setup', label: 'Setup wizard', icon: Wand2 }, { to: 'logs', label: 'Activity logs', icon: ClipboardList },
]

function useTheme() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem('nlh_theme') === 'dark' } catch { return false }
  })
  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark')
    root.dataset.adminTheme = dark ? 'dark' : 'light'
    try { localStorage.setItem('nlh_theme', dark ? 'dark' : 'light') } catch { /* */ }
  }, [dark])
  return [dark, setDark] as const
}

function Notifications({ onSelect }: { onSelect: (link?: string | null) => void }) {
  const [open, setOpen] = useState(false)
  const q = useGet(['notifs'], '/notifications', { page_size: 15 })
  const read = useAct((id: string) => api(`/notifications/${id}/read`, { method: 'POST' }), { invalidate: [['notifs']] })
  const all = useAct(() => api('/notifications/read-all', { method: 'POST' }), { invalidate: [['notifs']] })
  const items: any[] = q.data?.items ?? []
  const unread = items.filter((n) => !n.read).length
  const select = (item: any) => {
    if (!item.read) read.mutate(item.id)
    setOpen(false)
    onSelect(item.link)
  }
  return <div className="relative">
    <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} aria-expanded={open}
      className="relative grid h-10 w-10 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--fg)]"
      onClick={() => setOpen((value) => !value)}>
      <Bell className="h-5 w-5" />
      {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--danger)] px-1 text-[10px] font-semibold text-white">{unread}</span>}
    </button>
    {open && <section aria-label="Notifications" className="absolute right-0 top-full z-50 mt-2 w-[min(90vw,380px)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--fg)] shadow-2xl">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
        <div><h2 className="text-sm font-semibold">Notifications</h2><p className="text-xs text-[var(--muted)]">{unread ? `${unread} unread` : 'You’re all caught up'}</p></div>
        {unread > 0 && <button className="rounded-lg px-2 py-1 text-xs font-medium text-[var(--primary)] hover:bg-[var(--soft)]" onClick={() => all.mutate(undefined)}>Mark all read</button>}
      </div>
      <ul className="max-h-[min(65vh,420px)] divide-y divide-[var(--border)] overflow-y-auto">
        {q.isLoading && <li className="p-5 text-center text-sm text-[var(--muted)]">Loading notifications…</li>}
        {q.isError && <li className="p-5 text-center text-sm text-[var(--danger-fg)]">Could not load notifications.</li>}
        {!q.isLoading && !q.isError && items.length === 0 && <li className="p-6 text-center text-sm text-[var(--muted)]">Nothing new yet.</li>}
        {items.map((item) => <li key={item.id}>
          <button className={`w-full px-4 py-3 text-left transition hover:bg-[var(--soft)] ${item.read ? 'opacity-65' : ''}`} onClick={() => select(item)}>
            <span className="flex items-start gap-3"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-transparent' : 'bg-[var(--primary)]'}`} />
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{item.title}</span><span className="mt-0.5 block text-xs text-[var(--muted)]">{item.body}</span><span className="mt-1 block text-[10px] text-[var(--muted)]">{fmtDateTime(item.created_at)}</span></span>
            </span>
          </button>
        </li>)}
      </ul>
    </section>}
  </div>
}

export function AdminLayout({ superAdmin }: { superAdmin?: boolean }) {
  const { user, logout, can } = useAuth(); const nav = useNavigate(); const loc = useLocation(); const qc = useQueryClient()
  const [collapsed, setCollapsed] = useState(false); const [mobile, setMobile] = useState(false); const [dark, setDark] = useTheme()
  const [search, setSearch] = useState('')
  useEffect(() => setMobile(false), [loc.pathname])
  useEffect(() => { if (user?.role === 'super_admin' && !superAdmin) api('/system/support/enter-hotel-portal', { method: 'POST' }).catch(() => {}) }, [user, superAdmin])
  const base = superAdmin ? '/super-admin' : '/admin'
  const items = superAdmin ? SUPER.map((s) => ({ ...s, group: 'Platform' })) : NAV.filter((n) => can(n.perm))
  const groups = [...new Set(items.map((i) => i.group))]
  const crumb = loc.pathname.replace(base, '').split('/').filter(Boolean).map((s) => s.replace(/-/g, ' ')).join(' / ')
  const selectNotification = (link?: string | null) => { if (link) nav(link) }
  const renderSidebar = (isCollapsed: boolean) => <div className="flex h-full flex-col">
    <div className={`flex h-[76px] items-center border-b border-[var(--border)] ${isCollapsed ? 'justify-center px-2' : 'justify-between px-5'}`}>
      <Link to={base} className="flex min-w-0 items-center gap-3" aria-label="New Leaders admin home">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--primary)] text-white shadow-sm"><BedDouble className="h-5 w-5" /></span>
        {!isCollapsed && <span className="min-w-0"><span className="block truncate text-sm font-bold tracking-tight text-[var(--fg)]">New Leaders</span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">{superAdmin ? 'Platform console' : 'Hotel operations'}</span></span>}
      </Link>
      {!isCollapsed && <button type="button" aria-label="Collapse sidebar" title="Collapse sidebar" className="hidden h-9 w-9 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--fg)] md:grid" onClick={() => setCollapsed(true)}><ChevronLeft className="h-4 w-4" /></button>}
      {isCollapsed && <button type="button" aria-label="Expand sidebar" title="Expand sidebar" className="hidden h-9 w-9 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--fg)] md:grid" onClick={() => setCollapsed(false)}><ChevronLeft className="h-4 w-4 rotate-180" /></button>}
    </div>
    <nav aria-label="Main navigation" className={`flex-1 space-y-6 overflow-y-auto py-5 ${isCollapsed ? 'px-3' : 'px-4'}`}>
      {groups.map((group) => <div key={group}>
        {!isCollapsed && <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">{group}</p>}
        <div className="space-y-1">{items.filter((item) => item.group === group).map((item) => <NavLink key={item.to} to={`${base}/${item.to}`} title={isCollapsed ? item.label : undefined}
          className={({ isActive }) => `group flex min-h-10 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition ${isCollapsed ? 'justify-center px-0' : ''} ${isActive ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--fg)]'}`}>
          <item.icon className={`h-[18px] w-[18px] shrink-0 ${isCollapsed ? '' : 'transition group-hover:scale-105'}`} /><span className={isCollapsed ? 'sr-only' : 'truncate'}>{item.label}</span>
        </NavLink>)}</div>
      </div>)}
      {!superAdmin && user?.role === 'super_admin' && <Link className="flex items-center gap-2 rounded-xl border border-dashed border-[var(--border)] px-3 py-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--soft)]" to="/super-admin/dashboard"><Wand2 className="h-4 w-4" />{!isCollapsed && 'Super Admin console'}</Link>}
    </nav>
    {!isCollapsed && <div className="border-t border-[var(--border)] p-4"><div className="rounded-xl bg-[var(--soft)] px-3 py-3"><p className="text-xs font-semibold text-[var(--fg)]">Akyem Tafo</p><p className="mt-0.5 text-[11px] text-[var(--muted)]">Hotel management portal</p></div></div>}
  </div>
  return <div className="admin-ui min-h-screen bg-[var(--soft)] text-[var(--fg)]">
    <Seo title="Admin" noindex />
    <div className="flex min-h-screen">
      <aside className={`no-print sticky top-0 hidden h-screen shrink-0 border-r border-[var(--border)] bg-[var(--card)] transition-[width] duration-200 md:block ${collapsed ? 'w-[76px]' : 'w-[268px]'}`}>
        {renderSidebar(collapsed)}
      </aside>
      {mobile && <div className="no-print fixed inset-0 z-50 md:hidden">
        <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setMobile(false)} />
        <aside className="relative z-10 h-full w-[min(86vw,310px)] bg-[var(--card)] shadow-2xl">{renderSidebar(false)}</aside>
      </div>}
      <div className="flex min-w-0 flex-1 flex-col">
        {user?.role === 'super_admin' && !superAdmin && <div className="no-print border-b border-amber-300/60 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100">Viewing the hotel environment as Super Admin · actions are audited</div>}
        <header className="no-print sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-[var(--border)] bg-[var(--card)]/95 px-3 backdrop-blur-xl sm:gap-3 sm:px-5 lg:px-7">
          <button type="button" aria-label="Open navigation" aria-expanded={mobile} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--fg)] md:hidden" onClick={() => setMobile(true)}><Menu className="h-5 w-5" /></button>
          <div className="hidden min-w-0 sm:block"><p className="truncate text-sm font-semibold capitalize text-[var(--fg)]">{crumb || (superAdmin ? 'System overview' : 'Dashboard')}</p><p className="text-[11px] text-[var(--muted)]">{superAdmin ? 'Platform administration' : 'Hotel operations'}</p></div>
          {!superAdmin && can('reservations.view') && <form className="ml-auto hidden w-full max-w-[380px] md:block" onSubmit={(e) => { e.preventDefault(); nav(`/admin/reservations?q=${encodeURIComponent(search)}`) }}>
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" /><input aria-label="Search reservations" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reservations, guests…" className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--soft)] pl-9 pr-3 text-sm text-[var(--fg)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:bg-[var(--card)] focus:ring-2 focus:ring-[var(--primary)]/15" /></div>
          </form>}
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <button type="button" aria-label={`Switch to ${dark ? 'light' : 'dark'} mode`} title={`Switch to ${dark ? 'light' : 'dark'} mode`} className="grid h-10 w-10 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--fg)]" onClick={() => setDark((value) => !value)}>
              {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            {!superAdmin && <Notifications onSelect={selectNotification} />}
            <div className="hidden items-center gap-2 border-l border-[var(--border)] pl-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--soft)] text-xs font-bold text-[var(--primary)]">{user?.name?.split(/\s+/).map((part: string) => part[0]).slice(0, 2).join('').toUpperCase()}</span>
              <span className="hidden max-w-36 lg:block"><span className="block truncate text-xs font-semibold text-[var(--fg)]">{user?.name}</span><span className="block truncate text-[11px] text-[var(--muted)]">{user?.role_label}</span></span>
            </div>
            <Link to="/admin/change-password" title="Change password" className="hidden rounded-xl px-2.5 py-2 text-xs font-medium text-[var(--muted)] transition hover:bg-[var(--soft)] hover:text-[var(--fg)] sm:block">Password</Link>
            <button type="button" aria-label="Sign out" title="Sign out" className="grid h-10 w-10 place-items-center rounded-xl text-[var(--muted)] transition hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]" onClick={async () => { await logout(); qc.clear(); nav(superAdmin ? '/super-admin/login' : '/admin/login') }}><LogOut className="h-[18px] w-[18px]" /></button>
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1680px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"><Outlet /></main>
      </div>
    </div>
  </div>
}
