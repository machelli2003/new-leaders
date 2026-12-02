import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { LuPlus as Plus } from 'react-icons/lu'
import { api, errMsg } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useAct, useGet } from '@/lib/hooks'
import { Button } from '@/components/ui/button'
import { Check, Field, Input, Select, Textarea } from '@/components/ui/form'
import { Badge, Card, CardBody, Confirm, Modal, PageHeader, QueryState, StatusBadge, Table, Td, Th } from '@/components/ui/ui'
import { MediaPicker } from '@/components/MediaPicker'
import { addDays, fromMinor, isoToday, money, toMinor } from '@/lib/utils'

const emptyVenue = {
  name: '', slug: '', description: '', capacity: 30, daily_rate: '',
  opening_time: '06:00', closing_time: '23:00', capacity_confirmed: true, main_media_id: null as string | null,
  gallery_media_ids: [] as string[], status: 'draft',
}

function VenueForm({ venue, onClose }: { venue: any | null; onClose: () => void }) {
  const [v, setV] = useState<any>(venue ? {
    ...emptyVenue, ...venue, daily_rate: fromMinor(venue.daily_rate_minor ?? venue.hourly_rate_minor),
    capacity_confirmed: venue.capacity_confirmed ?? venue.slug !== 'event-centre',
  } : emptyVenue)
  const save = useAct(() => {
    const body = {
      name: v.name, slug: v.slug || null, description: v.description, capacity: Number(v.capacity),
      daily_rate_minor: toMinor(v.daily_rate), opening_time: v.opening_time, closing_time: v.closing_time,
      capacity_confirmed: v.capacity_confirmed,
      main_media_id: v.main_media_id, gallery_media_ids: v.gallery_media_ids, status: v.status,
    }
    return venue ? api(`/event-venues/admin/${venue.id}`, { method: 'PATCH', body }) : api('/event-venues/admin', { body })
  }, { ok: 'Event venue saved', invalidate: [['event-venues-admin'], ['event-venues'], ['pub', 'event-venues']], onOk: onClose })
  const field = (key: string) => ({ value: v[key] ?? '', onChange: (e: any) => setV({ ...v, [key]: e.target.value }) })

  return (<div className="space-y-3">
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Venue name"><Input required minLength={2} {...field('name')} /></Field>
      <Field label="URL slug (optional)"><Input {...field('slug')} placeholder="generated from name" /></Field>
      <Field label="Maximum capacity"><Input type="number" min={1} max={10000} required {...field('capacity')} /></Field>
      <Field label="Daily rate (GHS)"><Input type="number" min={0} step="0.01" required {...field('daily_rate')} /></Field>
      <Field label="Opens"><Input type="time" step={900} required {...field('opening_time')} /></Field>
      <Field label="Closes"><Input type="time" step={900} required {...field('closing_time')} /></Field>
    </div>
    {(v.slug === 'event-centre' || !v.capacity_confirmed) && <Check label="I confirmed this is the venue's actual maximum guest capacity." checked={v.capacity_confirmed} onChange={(e) => setV({ ...v, capacity_confirmed: e.target.checked })} />}
    <Field label="Description"><Textarea maxLength={3000} {...field('description')} /></Field>
    <MediaPicker label="Main image" category="event" value={v.main_media_id} onChange={(id: string | null) => setV({ ...v, main_media_id: id })} />
    <MediaPicker label="Gallery images" category="event" multiple value={v.gallery_media_ids} onChange={(ids: string[]) => setV({ ...v, gallery_media_ids: ids })} />
    <Field label="Status"><Select {...field('status')}><option value="draft">Draft</option><option value="published">Published / bookable</option></Select></Field>
    <p className="text-xs text-[var(--muted)]">Published venues with a non-zero daily rate appear on the Events page. You can upload and select photos here; uploads are categorized as Event media. The event centre's starting capacity is only a 500+ placeholder; confirm its actual maximum before publishing.</p>
    <Button loading={save.isPending} disabled={v.name.trim().length < 2} onClick={() => save.mutate(undefined)}>Save venue</Button>
  </div>)
}

export function EventVenuesAdmin() {
  const { can } = useAuth()
  const manage = can('rooms.manage')
  const venues = useGet<any[]>(['event-venues-admin'], '/event-venues/admin')
  const [editor, setEditor] = useState<any>(false)
  const [archive, setArchive] = useState<any>(null)
  const defaults = useAct(() => api('/event-venues/admin/defaults', { body: {} }), {
    ok: 'Standard venues added', invalidate: [['event-venues-admin'], ['pub', 'event-venues']],
  })
  const archiveVenue = useAct(() => api(`/event-venues/admin/${archive.id}`, { method: 'DELETE' }), {
    ok: 'Venue archived', invalidate: [['event-venues-admin'], ['event-venues'], ['pub', 'event-venues']], onOk: () => setArchive(null),
  })

  return (<><PageHeader title="Event venues" desc="Set fixed daily rates, capacity, opening hours, photos and publishing status."
    actions={<><Button variant="outline" asChild><Link to="/events">View public events</Link></Button>{manage && <><Button variant="outline" loading={defaults.isPending} onClick={() => defaults.mutate(undefined)}>Add standard venues</Button><Button onClick={() => setEditor({})}><Plus className="h-4 w-4" />Add venue</Button></>}</>} />
    <Card className="mb-5"><CardBody className="text-sm text-[var(--muted)]">Use “Add standard venues” once to create the requested 100-seat and 30-seat conference rooms and the 500+ event centre. They start as drafts with no rate. Add photos and fixed daily rates; confirm the event centre's actual maximum guest capacity before publishing it.</CardBody></Card>
    <QueryState q={venues as any} empty={{ show: venues.data?.length === 0, text: 'No event venues yet. Add the standard venues or create one.' }}>
      {venues.data && <Table><thead><tr><Th>Venue</Th><Th>Capacity</Th><Th>Daily rate</Th><Th>Hours</Th><Th>Status</Th><Th /></tr></thead>
        <tbody>{venues.data.map((v: any) => <tr key={v.id}><Td className="font-medium">{v.name}{v.id && v.main_image && <span className="ml-2 text-xs text-[var(--muted)]">Image set</span>}{v.capacity === 501 && <Badge tone="blue" className="ml-2">500+</Badge>}</Td>
          <Td>{!v.capacity_confirmed ? <><Badge tone="amber">{v.slug === 'event-centre' ? 'Confirm actual max' : 'Confirm capacity'}</Badge><div className="mt-1 text-xs">{v.capacity}</div></> : v.capacity === 501 && v.slug === 'event-centre' ? '500+' : v.capacity}</Td><Td>{(v.daily_rate_minor ?? v.hourly_rate_minor) ? money(v.daily_rate_minor ?? v.hourly_rate_minor) : <span className="text-amber-600 dark:text-amber-300">Not set</span>}</Td>
          <Td>{v.opening_time}–{v.closing_time}</Td><Td><StatusBadge status={v.status} /></Td>
          <Td>{manage && <><Button size="sm" variant="outline" onClick={() => setEditor(v)}>Edit</Button>{v.status !== 'archived' && <Button size="sm" variant="ghost" onClick={() => setArchive(v)}>Archive</Button>}</>}</Td>
        </tr>)}</tbody></Table>}
    </QueryState>
    <Modal wide open={editor !== false} onOpenChange={() => setEditor(false)} title={editor?.id ? 'Edit event venue' : 'New event venue'}>
      {editor !== false && <VenueForm venue={editor?.id ? editor : null} onClose={() => setEditor(false)} />}
    </Modal>
    <Confirm open={!!archive} onOpenChange={() => setArchive(null)} danger title={`Archive ${archive?.name}?`}
      desc="This venue will no longer accept new bookings. Existing bookings remain in the system."
      confirmLabel="Archive venue" loading={archiveVenue.isPending} onConfirm={() => archiveVenue.mutate(undefined)} />
  </>)
}

function StaffEventBookingForm({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    venue_id: '', date: addDays(isoToday(), 1), start_time: '09:00', end_time: '10:00',
    attendees: 30, event_type: 'Conference', name: '', email: '', phone: '', country: 'Ghana',
    special_requests: '', payment_mode: 'at_hotel', payment_option: 'full',
  })
  const [created, setCreated] = useState<any>(null)
  const venues = useGet<any[]>(['event-venues-admin'], '/event-venues/admin')
  const bookableVenues = (venues.data ?? []).filter((venue) => venue.status === 'published' && (venue.daily_rate_minor ?? venue.hourly_rate_minor) > 0)
  const venue = bookableVenues.find((item) => item.id === form.venue_id)
  const quoteInput = {
    venue_id: form.venue_id, date: form.date, start_time: form.start_time, end_time: form.end_time,
    attendees: Number(form.attendees), event_type: form.event_type,
  }
  const quoteReady = Boolean(form.venue_id && form.date && form.start_time && form.end_time && Number(form.attendees) > 0)
  const quote = useQuery({
    queryKey: ['event-staff-quote', quoteInput], enabled: quoteReady, retry: false,
    queryFn: () => api<any>('/event-bookings/quote', { auth: false, body: quoteInput }),
  })
  const create = useAct(() => api<any>('/event-bookings/admin', { body: {
    ...quoteInput,
    guest: { name: form.name, email: form.email || null, phone: form.phone, country: form.country },
    special_requests: form.special_requests, payment_mode: form.payment_mode, payment_option: form.payment_option,
  } }), { ok: 'Event booking created', invalidate: [['event-bookings']], onOk: setCreated })
  const set = (key: string) => (e: any) => setForm((v) => ({ ...v, [key]: e.target.value }))
  const validGuest = form.name.trim().length >= 2 && form.phone.trim().length >= 7 &&
    (form.payment_mode === 'at_hotel' || Boolean(form.email))
  const validPaymentOption = form.payment_mode !== 'payment_link' || form.payment_option === 'full' || Boolean(quote.data?.payment_options?.deposit)
  const canCreate = Boolean(quote.data?.available && validGuest && validPaymentOption && !quote.isFetching)

  if (created) return <div className="space-y-4">
    <p>Booking <strong>{created.reference}</strong> was created with status <strong>{created.status}</strong>.</p>
    {created.authorization_url ? <div className="space-y-2">
      <p className="text-sm text-[var(--muted)]">The payment link was emailed if guest email delivery is configured. You can also share this link directly:</p>
      <Input aria-label="Payment link" readOnly value={created.authorization_url} onFocus={(e) => e.currentTarget.select()} />
      <a className="text-sm text-[var(--primary)] underline" href={created.authorization_url} target="_blank" rel="noreferrer">Open payment link</a>
    </div> : <p className="text-sm text-[var(--muted)]">The event time is confirmed and held. Record payment from the booking list when payment is collected.</p>}
    <Button onClick={onClose}>Done</Button>
  </div>

  return <div className="space-y-4">
    {venues.isError && <p role="alert" className="text-sm text-[var(--danger)]">{errMsg(venues.error)}</p>}
    {!venues.isLoading && !venues.isError && bookableVenues.length === 0 && <p className="text-sm text-amber-700 dark:text-amber-300">No published, priced venues are available for booking.</p>}
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Venue"><Select value={form.venue_id} onChange={set('venue_id')} disabled={venues.isLoading || bookableVenues.length === 0}>
        <option value="">Choose a venue</option>{bookableVenues.map((item) => <option key={item.id} value={item.id}>{item.name} — up to {item.capacity}</option>)}
      </Select></Field>
      <Field label="Event type"><Select value={form.event_type} onChange={set('event_type')}><option>Conference</option><option>Engagement</option><option>Wedding</option><option>Party</option><option>Other</option></Select></Field>
      <Field label="Date"><Input type="date" min={isoToday()} required value={form.date} onChange={set('date')} /></Field>
      <Field label="Expected guests"><Input type="number" min={1} max={venue?.capacity ?? 10000} required value={form.attendees} onChange={set('attendees')} /></Field>
      <Field label="Start time"><Input type="time" step={900} required value={form.start_time} onChange={set('start_time')} /></Field>
      <Field label="End time"><Input type="time" step={900} required value={form.end_time} onChange={set('end_time')} /></Field>
    </div>
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Guest name"><Input required minLength={2} value={form.name} onChange={set('name')} /></Field>
      <Field label="Guest phone"><Input required minLength={7} value={form.phone} onChange={set('phone')} /></Field>
      <Field label="Guest email" hint={form.payment_mode === 'payment_link' ? 'Required to send a payment link.' : 'Optional for pay-at-hotel bookings.'}>
        <Input type="email" required={form.payment_mode === 'payment_link'} value={form.email} onChange={set('email')} />
      </Field>
      <Field label="Country"><Input value={form.country} onChange={set('country')} /></Field>
    </div>
    <Field label="Special requests"><Textarea maxLength={1000} value={form.special_requests} onChange={set('special_requests')} /></Field>
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Payment arrangement"><Select value={form.payment_mode} onChange={set('payment_mode')}>
        <option value="at_hotel">Pay at hotel</option><option value="payment_link">Send online payment link</option>
      </Select></Field>
      {form.payment_mode === 'payment_link' && <Field label="Payment amount"><Select value={form.payment_option} onChange={set('payment_option')}>
        <option value="full">Pay in full</option><option value="deposit" disabled={!quote.data?.payment_options?.deposit}>Pay deposit</option>
      </Select></Field>}
    </div>
    {quote.isError && <p role="alert" className="text-sm text-[var(--danger)]">{errMsg(quote.error)}</p>}
    {quote.isFetching && <p className="text-xs text-[var(--muted)]">Checking availability and price…</p>}
    {quote.data && <div className="rounded-md border border-[var(--border)] p-3 text-sm">
      {!quote.data.available ? <p className="text-amber-700 dark:text-amber-300">That time is unavailable. Choose another slot.</p> : <>
        <div className="flex justify-between"><span>Venue hire (fixed daily rate)</span><span>{money(quote.data.subtotal_minor, quote.data.currency)}</span></div>
        {quote.data.taxes.map((tax: any) => <div key={tax.name} className="flex justify-between text-[var(--muted)]"><span>{tax.name}</span><span>{money(tax.amount_minor, quote.data.currency)}</span></div>)}
        <div className="mt-2 flex justify-between border-t border-[var(--border)] pt-2 font-semibold"><span>Total</span><span>{money(quote.data.total_minor, quote.data.currency)}</span></div>
      </>}
    </div>}
    <Button loading={create.isPending} disabled={!canCreate} onClick={() => create.mutate(undefined)}>
      {form.payment_mode === 'payment_link' ? 'Create booking and payment link' : 'Confirm booking'}
    </Button>
  </div>
}

export function EventBookingsAdmin() {
  const { can } = useAuth()
  const bookings = useGet<any[]>(['event-bookings'], '/event-bookings/admin')
  const [cancel, setCancel] = useState<any>(null)
  const [staffBooking, setStaffBooking] = useState(false)
  const [offlinePayment, setOfflinePayment] = useState<any>(null)
  const [paymentForm, setPaymentForm] = useState({ amount: '', method: 'cash', note: '' })
  const [idempotencyKey, setIdempotencyKey] = useState('')
  const reject = useAct((id: string) => api(`/event-bookings/admin/${id}/reject-cancellation`, { method: 'POST' }), {
    ok: 'Cancellation request declined', invalidate: [['event-bookings']],
  })
  const reviewChange = useAct((id: string) => api(`/event-bookings/admin/${id}/review-change-request`, { method: 'POST' }), {
    ok: 'Change request marked reviewed', invalidate: [['event-bookings']],
  })
  const cancelBooking = useAct(() => api(`/event-bookings/admin/${cancel.id}/cancel`, {
    method: 'POST', body: { reason: 'Cancelled by hotel staff' },
  }), { ok: 'Event booking cancelled', invalidate: [['event-bookings']] , onOk: () => setCancel(null) })
  const recordPayment = useAct(() => api(`/event-bookings/admin/${offlinePayment.id}/offline-payment`, { body: {
    amount_minor: toMinor(paymentForm.amount),
    method: paymentForm.method, note: paymentForm.note, idempotency_key: idempotencyKey,
  } }), { ok: 'Payment recorded', invalidate: [['event-bookings'], ['payments']], onOk: () => setOfflinePayment(null) })
  const openPayment = (booking: any) => {
    setOfflinePayment(booking)
    setPaymentForm({ amount: fromMinor(booking.balance), method: 'cash', note: '' })
    setIdempotencyKey(`event-payment-${crypto.randomUUID()}`)
  }
  const validPayment = offlinePayment && toMinor(paymentForm.amount) > 0 && toMinor(paymentForm.amount) <= offlinePayment.balance

  return (<><PageHeader title="Event bookings" desc="Event venue reservations and their payment status."
    actions={can('reservations.create') && <Button onClick={() => setStaffBooking(true)}><Plus className="h-4 w-4" />New booking</Button>} />
    <QueryState q={bookings as any} empty={{ show: bookings.data?.length === 0, text: 'No event bookings have been made yet.' }}>
      {bookings.data && <Table><thead><tr><Th>Reference</Th><Th>Venue & event</Th><Th>Date / time</Th><Th>Guest</Th><Th>Guests</Th><Th>Total</Th><Th>Status</Th><Th>Payment</Th><Th /></tr></thead>
        <tbody>{bookings.data.map((b: any) => {
          const event = b.event_booking
          return <tr key={b.id}><Td className="font-medium">{b.reference}<div className="text-xs text-[var(--muted)]">{b.source === 'staff' ? 'Staff-created' : 'Online'}</div></Td>
            <Td>{event?.venue_name}<div className="text-xs text-[var(--muted)]">{event?.event_type}</div></Td>
            <Td>{event?.date}<div className="text-xs text-[var(--muted)]">{event?.start_time}–{event?.end_time}</div></Td>
            <Td>{b.guest?.name}<div className="text-xs text-[var(--muted)]">{b.guest?.email}</div></Td>
            <Td>{event?.attendees}</Td><Td>{money(b.total_amount, b.pricing?.currency)}</Td><Td><StatusBadge status={b.status} />{b.needs_attention && <div className="mt-1 text-xs text-[var(--danger)]">{b.attention_reason}</div>}</Td>
            <Td><StatusBadge status={b.payment_status} />{b.change_request && <div className="mt-1 text-xs text-sky-800">Change ({b.change_request.status}): {b.change_request.message}</div>}</Td>
            <Td>{can('payments.record') && b.status === 'confirmed' && b.balance > 0 && <Button size="sm" variant="outline" onClick={() => openPayment(b)}>Record payment</Button>}
              {can('reservations.manage') && b.status === 'cancellation_requested' && <Button size="sm" variant="outline" loading={reject.isPending} onClick={() => reject.mutate(b.id)}>Decline request</Button>}
              {can('reservations.manage') && b.change_request?.status === 'pending' && <Button size="sm" variant="outline" loading={reviewChange.isPending} onClick={() => reviewChange.mutate(b.id)}>Mark change reviewed</Button>}
              {can('reservations.manage') && ['pending', 'confirmed', 'cancellation_requested'].includes(b.status) && <Button size="sm" variant="destructive" onClick={() => setCancel(b)}>Cancel</Button>}</Td>
          </tr>
        })}</tbody></Table>}
    </QueryState>
    <Modal wide open={staffBooking} onOpenChange={setStaffBooking} title="Create event booking">
      {staffBooking && <StaffEventBookingForm onClose={() => setStaffBooking(false)} />}
    </Modal>
    <Modal open={!!offlinePayment} onOpenChange={() => setOfflinePayment(null)} title="Record event payment"
      desc={offlinePayment ? `Outstanding balance: ${money(offlinePayment.balance, offlinePayment.pricing?.currency)}` : undefined}>
      <div className="space-y-3">
        <Field label="Amount"><Input type="number" min="0.01" max={offlinePayment ? fromMinor(offlinePayment.balance) : undefined} step="0.01" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} /></Field>
        <Field label="Method"><Select value={paymentForm.method} onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}>{['cash', 'mobile_money', 'card_pos', 'bank_transfer', 'other'].map((method) => <option key={method} value={method}>{method.replace(/_/g, ' ')}</option>)}</Select></Field>
        <Field label="Note (optional)"><Input maxLength={300} value={paymentForm.note} onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })} /></Field>
        <Button loading={recordPayment.isPending} disabled={!validPayment} onClick={() => recordPayment.mutate(undefined)}>Record payment</Button>
      </div>
    </Modal>
    <Confirm open={!!cancel} onOpenChange={() => setCancel(null)} danger title={`Cancel booking ${cancel?.reference}?`}
      desc="This releases the event time. Any paid amount will be handled under the hotel cancellation and refund policy."
      confirmLabel="Cancel booking" loading={cancelBooking.isPending} onConfirm={() => cancelBooking.mutate(undefined)} />
  </>)
}
