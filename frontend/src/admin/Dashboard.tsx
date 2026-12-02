import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { IconType as LucideIcon } from 'react-icons'
import { LuArrowDownToLine as ArrowDownToLine, LuArrowRight as ArrowRight, LuArrowUpRight as ArrowUpRight, LuBedDouble as BedDouble, LuCalendarCheck2 as CalendarCheck2, LuCalendarClock as CalendarClock, LuCircleAlert as CircleAlert, LuCreditCard as CreditCard, LuDoorOpen as DoorOpen, LuPlus as Plus, LuSparkles as Sparkles, LuUsers as Users, LuWrench as Wrench } from 'react-icons/lu'
import { useAuth } from '@/lib/auth'
import { useGet } from '@/lib/hooks'
import { Button } from '@/components/ui/button'
import { Card, CardBody, CardHeader, PageHeader, QueryState, StatusBadge } from '@/components/ui/ui'
import { fmtDate, money } from '@/lib/utils'

function TrendChart({ title, data, x, y, bar, currency, minorUnits = true, percent }: { title: string; data: any[]; x: string; y: string; bar?: boolean; currency?: boolean; minorUnits?: boolean; percent?: boolean }) {
  const grid = 'var(--chart-grid)'
  const label = 'var(--chart-text)'
  const tooltipStyle = { backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: 12, color: 'var(--fg)' }
  const currencyValue = (value: number | string) => money(minorUnits ? Number(value) : Math.round(Number(value) * 100))
  const tooltipValue = (value: unknown): ReactNode => {
    if (typeof value !== 'number' && typeof value !== 'string') return '—'
    if (percent) return `${value}%`
    return currency ? currencyValue(value) : value
  }
  const axisValue = (value: number) => percent ? `${value}%` : currency ? String(minorUnits ? value / 100 : value) : String(value)

  return <Card className="overflow-hidden">
    <CardHeader><div><h2 className="text-sm font-semibold text-[var(--fg)]">{title}</h2><p className="mt-1 text-xs text-[var(--muted)]">Last 30 days</p></div><span className="rounded-lg bg-[var(--soft)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">Trend</span></CardHeader>
    <CardBody className="h-[270px] px-2 pb-4 pt-5 sm:px-5">
      {data?.length ? <ResponsiveContainer width="100%" height="100%">
        {bar
          ? <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke={grid} strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey={x} tickFormatter={(value) => String(value).slice(5)} tick={{ fill: label, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: label, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={axisValue} />
            <Tooltip formatter={tooltipValue} contentStyle={tooltipStyle} cursor={{ fill: grid, opacity: 0.45 }} />
            <Bar dataKey={y} fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={38} />
          </BarChart>
          : <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid stroke={grid} strokeDasharray="4 5" vertical={false} />
            <XAxis dataKey={x} tickFormatter={(value) => String(value).slice(5)} tick={{ fill: label, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: label, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={axisValue} />
            <Tooltip formatter={tooltipValue} contentStyle={tooltipStyle} />
            <Line dataKey={y} stroke="var(--accent)" strokeWidth={3} dot={false} activeDot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--card)', strokeWidth: 3 }} />
          </LineChart>}
      </ResponsiveContainer> : <p className="grid h-full place-items-center text-sm text-[var(--muted)]">No trend data for this period yet.</p>}
    </CardBody>
  </Card>
}

function Metric({ label, value, note, icon: Icon, tone }: { label: string; value: string | number; note: string; icon: LucideIcon; tone?: 'danger' }) {
  return <Card className="p-4 sm:p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">{label}</p><p className={`mt-2 text-2xl font-semibold tracking-tight sm:text-3xl ${tone === 'danger' && value ? 'text-[var(--danger)]' : 'text-[var(--fg)]'}`}>{value}</p></div>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone === 'danger' && value ? 'bg-[var(--danger-bg)] text-[var(--danger)]' : 'bg-[var(--soft)] text-[var(--primary)]'}`}><Icon className="h-[18px] w-[18px]" /></span>
    </div>
    <p className="mt-3 truncate text-xs text-[var(--muted)]">{note}</p>
  </Card>
}

function Worklist({ title, subtitle, icon: Icon, children, href, empty }: { title: string; subtitle: string; icon: LucideIcon; children: ReactNode; href?: string; empty: boolean }) {
  return <Card className="overflow-hidden">
    <CardHeader>
      <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--soft)] text-[var(--primary)]"><Icon className="h-4 w-4" /></span><div><h2 className="text-sm font-semibold text-[var(--fg)]">{title}</h2><p className="mt-0.5 text-xs text-[var(--muted)]">{subtitle}</p></div></div>
      {href && !empty && <Link to={href} className="flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline">View all <ArrowRight className="h-3.5 w-3.5" /></Link>}
    </CardHeader>
    <CardBody className="space-y-1">{children}</CardBody>
  </Card>
}

export function Dashboard() {
  const { can, user } = useAuth()
  const q = useGet(['dash'], '/reports/dashboard')
  const d = q.data
  const firstName = user?.name?.trim().split(/\s+/)[0]

  return <>
    <PageHeader title={`Welcome back${firstName ? `, ${firstName}` : ''}`}
      desc={d?.today ? `${fmtDate(d.today)} · Your hotel at a glance` : 'Your hotel at a glance'}
      actions={<div className="flex flex-wrap gap-2">
        {can('reservations.create') && <Button asChild size="sm"><Link to="/admin/reservations/new"><Plus className="h-4 w-4" />New reservation</Link></Button>}
        {can('reservations.create') && <Button asChild size="sm" variant="outline"><Link to="/admin/event-bookings"><CalendarCheck2 className="h-4 w-4" />Event bookings</Link></Button>}
      </div>} />
    <QueryState q={q}>{d && <div className="space-y-5 sm:space-y-6">
      <section aria-label="Today's overview" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Today's check-ins" value={d.todays_check_ins} note="Guests arriving today" icon={DoorOpen} />
        <Metric label="Today's check-outs" value={d.todays_check_outs} note="Guests departing today" icon={ArrowDownToLine} />
        <Metric label="Occupancy" value={`${d.occupancy_percent}%`} note={`${d.rooms_occupied} of ${d.rooms_total} rooms occupied`} icon={BedDouble} />
        <Metric label="Available rooms" value={d.rooms_available} note="Ready for new reservations" icon={CalendarClock} />
        <Metric label="Pending reservations" value={d.pending_reservations} note="Awaiting confirmation or payment" icon={CalendarCheck2} />
        <Metric label="Cancellation requests" value={d.cancellation_requests} note="Guest requests to review" icon={CircleAlert} />
        <Metric label="Needs attention" value={d.needs_attention} note="Bookings needing staff follow-up" icon={Sparkles} tone="danger" />
        <Metric label="Rooms in maintenance" value={d.rooms_maintenance} note="Currently out of service" icon={Wrench} />
        {d.total_revenue_minor !== undefined && <>
          <Metric label="Net revenue" value={money(d.total_revenue_minor)} note="After recorded refunds" icon={ArrowUpRight} />
          <Metric label="Outstanding balances" value={money(d.outstanding_balances_minor)} note="Across active reservations" icon={CreditCard} />
        </>}
      </section>

      <section aria-label="Today's operations" className="grid gap-4 xl:grid-cols-2">
        <Worklist title="Today's arrivals" subtitle={`${d.today_arrivals.length} check-in${d.today_arrivals.length === 1 ? '' : 's'}`} icon={DoorOpen} href="/admin/reservations" empty={!d.today_arrivals.length}>
          {d.today_arrivals.length ? d.today_arrivals.map((item: any) => <Link key={item.id} to={`/admin/reservations/${item.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]">
            <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[var(--fg)]">{item.guest}</span><span className="mt-0.5 block text-xs text-[var(--muted)]">{item.reference} · {item.rooms} room(s)</span></span><StatusBadge status={item.status} />
          </Link>) : <p className="py-2 text-sm text-[var(--muted)]">No room arrivals scheduled today.</p>}
        </Worklist>
        <Worklist title="Today's departures" subtitle={`${d.today_departures.length} check-out${d.today_departures.length === 1 ? '' : 's'}`} icon={ArrowDownToLine} href="/admin/reservations" empty={!d.today_departures.length}>
          {d.today_departures.length ? d.today_departures.map((item: any) => <Link key={item.id} to={`/admin/reservations/${item.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]">
            <span className="min-w-0"><span className="block truncate text-sm font-semibold text-[var(--fg)]">{item.guest}</span><span className="mt-0.5 block text-xs text-[var(--muted)]">{item.reference} · {item.rooms} room(s)</span></span><StatusBadge status={item.status} />
          </Link>) : <p className="py-2 text-sm text-[var(--muted)]">No room departures scheduled today.</p>}
        </Worklist>
        {can('housekeeping.view') && <Worklist title="Rooms not ready" subtitle={`${d.rooms_not_ready?.length ?? 0} room${(d.rooms_not_ready?.length ?? 0) === 1 ? '' : 's'} need attention`} icon={Sparkles} href="/admin/housekeeping" empty={!d.rooms_not_ready?.length}>
          {d.rooms_not_ready?.length ? d.rooms_not_ready.map((room: any) => <Link key={room.id} to="/admin/housekeeping" className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]"><span className="text-sm font-medium">Room {room.number}</span><StatusBadge status={room.status} /></Link>) : <p className="py-2 text-sm text-[var(--muted)]">All rooms are ready.</p>}
        </Worklist>}
        {can('payments.view') && <Worklist title="Outstanding balances" subtitle={`${d.overdue_balance_count ?? 0} reservation${(d.overdue_balance_count ?? 0) === 1 ? '' : 's'} to follow up`} icon={CreditCard} href="/admin/payments" empty={!d.overdue_balances?.length}>
          {d.overdue_balances?.length ? d.overdue_balances.map((item: any) => <Link key={item.id} to={`/admin/reservations/${item.id}`} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]"><span className="min-w-0 truncate text-sm font-medium">{item.reference} · {item.guest}</span><span className="shrink-0 text-sm font-semibold text-[var(--danger)]">{money(item.balance_minor)}</span></Link>) : <p className="py-2 text-sm text-[var(--muted)]">No outstanding balances to follow up.</p>}
        </Worklist>}
        {can('maintenance.manage') && <Worklist title="Open maintenance" subtitle={`${d.open_maintenance_count ?? 0} active request${(d.open_maintenance_count ?? 0) === 1 ? '' : 's'}`} icon={Wrench} href="/admin/maintenance" empty={!d.open_maintenance?.length}>
          {d.open_maintenance?.length ? d.open_maintenance.map((item: any) => <Link key={item.id} to="/admin/maintenance" className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]"><span className="min-w-0"><span className="block truncate text-sm font-medium">{item.title}</span><span className="text-xs text-[var(--muted)]">Rooms {item.room_numbers?.join(', ')}</span></span><StatusBadge status={item.priority} /></Link>) : <p className="py-2 text-sm text-[var(--muted)]">No open maintenance requests.</p>}
        </Worklist>}
      </section>

      <section aria-label="Performance trends" className="grid gap-4 xl:grid-cols-2">
        {d.revenue_trend && <TrendChart title="Revenue" data={d.revenue_trend} x="date" y="net_minor" bar currency />}
        <TrendChart title="Occupancy" data={d.occupancy_trend} x="date" y="occupancy_percent" percent />
        <TrendChart title="New reservations" data={d.reservation_trend} x="date" y="count" bar />
        {d.category_performance && <TrendChart title="Revenue by room category" data={d.category_performance} x="category" y="revenue" bar currency minorUnits={false} />}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Worklist title="Upcoming arrivals" subtitle="Next confirmed stays" icon={Users} href="/admin/reservations" empty={!d.upcoming.length}>
          {d.upcoming.length ? d.upcoming.map((item: any) => <Link key={item.id} to={`/admin/reservations/${item.id}`} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition hover:bg-[var(--soft)]"><span className="min-w-0"><span className="block truncate text-sm font-semibold">{item.guest}</span><span className="text-xs text-[var(--muted)]">{item.reference}</span></span><span className="shrink-0 text-xs text-[var(--muted)]">{fmtDate(item.check_in)}</span></Link>) : <p className="py-2 text-sm text-[var(--muted)]">No upcoming confirmed arrivals.</p>}
        </Worklist>
        {can('payments.view') && d.recent_payments && <Worklist title="Recent payments" subtitle="Latest recorded transactions" icon={CreditCard} href="/admin/payments" empty={!d.recent_payments.length}>
          {d.recent_payments.length ? d.recent_payments.map((payment: any) => <div key={payment.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-3"><span className="min-w-0 truncate text-sm font-medium">{payment.reservation ?? payment.reference}</span><span className="flex shrink-0 items-center gap-2 text-sm font-semibold">{money(payment.amount_minor)} <StatusBadge status={payment.status} /></span></div>) : <p className="py-2 text-sm text-[var(--muted)]">No payments recorded yet.</p>}
        </Worklist>}
      </section>
    </div>}</QueryState>
  </>
}
