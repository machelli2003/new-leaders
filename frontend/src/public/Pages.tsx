import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LuBedDouble as BedDouble, LuCheck as Check, LuChevronDown as ChevronDown, LuChevronLeft as ChevronLeft, LuChevronRight as ChevronRight, LuClock as Clock, LuMail as Mail, LuMapPin as MapPin, LuPhone as Phone, LuRuler as Ruler, LuUsers as Users, LuWifi as Wifi, LuWind as Wind, LuX as X } from 'react-icons/lu'
import type { IconType } from 'react-icons'
import { BiCloset } from 'react-icons/bi'
import { FaBaby, FaBed, FaCar, FaDumbbell, FaHotTubPerson, FaLock, FaMicrophone, FaMugHot, FaMusic, FaPersonSwimming, FaPhone, FaShower, FaSpa, FaTemperatureHigh, FaTv, FaUsers, FaUtensils, FaWifi, FaWineGlass } from 'react-icons/fa6'
import { MdBalcony, MdDesk, MdDry, MdEventSeat, MdKitchen, MdLiveTv, MdLocalLaundryService, MdOutlineAutoAwesome, MdTableRestaurant } from 'react-icons/md'
import { TbAirConditioning } from 'react-icons/tb'
import { Img } from '@/components/Img'
import { GallerySlideshow } from '@/components/Slideshow'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Container, EventVenueCard, Heading, PageHero, Pending, Prose, RoomCard, Section } from './Parts'
import { useEventVenues, useGallery, useItems, useOffers, useRoom, useRooms, useSection, useSite } from './data'
import { QueryState } from '@/components/ui/ui'
import { money } from '@/lib/utils'

export function About() {
  const section = useSection('about')
  const c = section.data?.content
  return (<><Seo title="About" path="/about" /><PageHero title={c?.title ?? 'About the hotel'} />
    <Section><div className="grid gap-12 lg:grid-cols-2">{c?.body ? <Prose text={c.body} /> : section.isLoading ? null : section.isError ? <p role="alert" className="text-sm text-red-700">The hotel story could not be loaded. Please try again later.</p> : <Pending what="The hotel story" />}<Img media={c?.image} className="aspect-[4/3] w-full rounded-2xl" label="About" /></div>
      {!!c?.highlights?.length && <div className="mt-14 grid gap-6 md:grid-cols-3">{c.highlights.map((h: any, i: number) => <div key={i} className="rounded-xl border border-sand bg-white p-6"><h3 className="text-2xl font-semibold text-forest-800">{h.title}</h3><p className="mt-2 text-sm text-[#4b5750]">{h.text}</p></div>)}</div>}</Section></>)
}

export function Rooms() {
  const q = useRooms()
  return (<><Seo title="Rooms & Suites" path="/rooms" /><PageHero title="Rooms & Suites" sub="Comfortable accommodation for every stay." />
    <Section><QueryState q={q as any} empty={{ show: !q.data?.length, text: 'Rooms will appear here once published by the hotel.' }}>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{q.data?.map((r) => <RoomCard key={r.id} room={r} shuffleImages />)}</div></QueryState></Section></>)
}

const AMENITY_ICONS: Array<[RegExp, IconType]> = [
  [/\bdstv\b/i, MdLiveTv],
  [/\b(tv|screen|television)\b/i, FaTv],
  [/tea|coffee|kettle|espresso/i, FaMugHot],
  [/water\s*heater|hot\s*water/i, FaTemperatureHigh],
  [/bath|shower|toilet|washroom/i, FaShower],
  [/hair\s?dryer|dryer/i, MdDry],
  [/bed|mattress|pillow/i, FaBed],
  [/wi-?fi|internet/i, FaWifi],
  [/\b(air\s*condition(er|ing)?|ac|cool(ing)?|fan|climate)\b/i, TbAirConditioning],
  [/wardrobe|closet|cabinet/i, BiCloset],
  [/guests?/i, FaUsers],
  [/music|sound|dj/i, FaMusic],
  [/chiavari|chair|seating/i, MdEventSeat],
  [/short\/long\s*tables|tables/i, MdTableRestaurant],
  [/study|desk|table|work/i, MdDesk],
  [/safe|lock|box|security/i, FaLock],
  [/mini\s?bar|fridge|refrigerator|drink/i, FaWineGlass],
  [/crib|baby|child|family|extra mattress/i, FaBaby],
  [/iron|ironing|laundry|washing/i, MdLocalLaundryService],
  [/balcony|view|terrace/i, MdBalcony],
  [/pool|swim/i, FaPersonSwimming],
  [/gym|fitness|exercise/i, FaDumbbell],
  [/spa|massage|sauna/i, FaSpa],
  [/jacuzzi|hot\s*tub/i, FaHotTubPerson],
  [/parking|\bcar\b/i, FaCar],
  [/audio|microphone|presentation/i, FaMicrophone],
  [/catering|refreshments|dining/i, FaUtensils],
  [/phone|telephone/i, FaPhone],
  [/microwave|oven|kitchen/i, MdKitchen],
]

function amenityIcon(name: string): IconType {
  const match = AMENITY_ICONS.find(([re]) => re.test(name))
  return match ? match[1] : MdOutlineAutoAwesome
}

function RoomCarousel({ imgs, name }: { imgs: any[]; name: string }) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (imgs.length <= 1) return
    const id = setInterval(() => setActive((i) => (i + 1) % imgs.length), 3500)
    return () => clearInterval(id)
  }, [imgs.length])
  if (!imgs.length) return null
  const prev = () => setActive((i) => (i - 1 + imgs.length) % imgs.length)
  const next = () => setActive((i) => (i + 1) % imgs.length)
  const prevIdx = (active - 1 + imgs.length) % imgs.length
  const nextIdx = (active + 1) % imgs.length

  return (
    <div className="relative w-full overflow-hidden bg-neutral-900">
      <div className="flex h-[360px] w-full items-stretch gap-1 sm:h-[440px] lg:h-[520px]">
        {imgs.length > 2 && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous photo"
            className="hidden h-full flex-1 overflow-hidden opacity-85 transition-opacity hover:opacity-100 md:block"
          >
            <Img media={imgs[prevIdx]} eager className="h-full w-full object-cover" sizes="33vw" label={name} />
          </button>
        )}
        <div className={`relative h-full overflow-hidden ${imgs.length > 2 ? 'w-full md:w-[44%]' : imgs.length === 2 ? 'w-full md:w-2/3' : 'w-full'}`}>
          <Img media={imgs[active]} eager className="h-full w-full object-cover" sizes="(min-width:768px) 50vw, 100vw" label={name} />
        </div>
        {imgs.length > 1 && (
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="hidden h-full flex-1 overflow-hidden opacity-85 transition-opacity hover:opacity-100 md:block"
          >
            <Img media={imgs[nextIdx]} eager className="h-full w-full object-cover" sizes="33vw" label={name} />
          </button>
        )}
      </div>

      {imgs.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous photo"
            className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-forest-800 shadow-lg transition hover:scale-105 hover:bg-white md:flex sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-forest-800 shadow-lg transition hover:scale-105 hover:bg-white md:flex sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/30 px-3 py-1.5 backdrop-blur-xs">
            {imgs.map((m: any, i: number) => (
              <button
                key={m.id ?? i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Photo ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === active ? 'w-5 bg-white' : 'w-2 bg-white/55 hover:bg-white/80'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function uniqueMedia(main: any, gallery?: any[]) {
  const seen = new Set<string>()
  return [main, ...(gallery ?? [])].filter((m) => {
    if (!m) return false
    const key = m.id ?? m.url
    if (key && seen.has(key)) return false
    if (key) seen.add(key)
    return true
  })
}

export function RoomDetail() {
  const { slug = '' } = useParams()
  const q = useRoom(slug)
  const r = q.data
  const imgs = r ? uniqueMedia(r.main_image, r.gallery_images) : []
  const amenities: any[] = r?.amenities ?? []
  const familyAmenities = amenities.filter((a) => /crib|baby|child|family|extra mattress/i.test(a.name ?? ''))
  const roomAmenities = amenities.filter((a) => !/crib|baby|child|family|extra mattress/i.test(a.name ?? ''))

  return (
    <>
      <Seo title={r?.name} description={r?.short_description} path={`/rooms/${slug}`} />
      <QueryState q={q as any}>
        {r && (
          <>
            <RoomCarousel imgs={imgs} name={r.name} />
            <Section>
              <div className="mx-auto max-w-4xl space-y-10">
                <div className="space-y-4">
                  <h1 className="text-4xl font-semibold text-forest-800 sm:text-5xl">{r.name}</h1>
                  {r.is_sample && <p className="inline-block rounded bg-amber-100 px-3 py-1 text-xs text-amber-900">Sample data: not confirmed hotel information.</p>}
                  {r.short_description && <p className="text-base italic text-[#5b665f]">{r.short_description}</p>}

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-sand pb-6 pt-2 text-sm text-[#38443d]">
                    {r.room_size_sqm && (
                      <span className="flex items-center gap-2"><Ruler className="h-4 w-4 text-forest-800" />{r.room_size_sqm} m²</span>
                    )}
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-forest-800" />{r.max_occupancy} Guests</span>
                    {r.bed_configuration && (
                      <span className="flex items-center gap-2"><BedDouble className="h-4 w-4 text-forest-800" />{r.bed_configuration}</span>
                    )}
                    <span className="flex items-center gap-2"><Wifi className="h-4 w-4 text-forest-800" />Free Wi-Fi</span>
                    <span className="flex items-center gap-2"><Wind className="h-4 w-4 text-forest-800" />Air Conditioning</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 text-center">
                  {r.default_rate_minor ? (
                    <div className="text-sm text-[#5b665f]">
                      Starting from <span className="text-2xl font-semibold text-forest-800">{money(r.default_rate_minor)}</span> <span>/ night</span>
                      <span className="ml-2 text-xs text-[#7a847e]">(Taxes included)</span>
                    </div>
                  ) : null}
                  <Button asChild variant="gold" size="lg" className="min-w-[220px] px-10">
                    <Link to="/booking/search">Book Your Stay</Link>
                  </Button>
                  <p className="text-xs text-[#7a847e]">All room rates are tax-inclusive. Final price depends on your dates and any seasonal rates.</p>
                </div>

                {r.full_description && (
                  <div className="text-[15px] leading-relaxed text-[#38443d]">
                    <Prose text={r.full_description} />
                  </div>
                )}

                {roomAmenities.length > 0 && (
                  <div className="border-t border-sand pt-8">
                    <h2 className="mb-6 text-2xl font-semibold text-forest-800 sm:text-3xl">Room Amenities</h2>
                    <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
                      {roomAmenities.map((a: any) => {
                        const Icon = amenityIcon(a.name ?? '')
                        return (
                          <li key={a.id} className="flex items-center gap-3 text-sm text-[#38443d]">
                            <Icon className="h-5 w-5 shrink-0 text-gold-500" aria-hidden="true" />
                            <span>{a.name}</span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}

                {familyAmenities.length > 0 && (
                  <div className="pt-2">
                    <h2 className="mb-5 text-2xl font-semibold text-forest-800 sm:text-3xl">Family-friendly Amenities</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {familyAmenities.map((a: any) => {
                        const Icon = amenityIcon(a.name ?? '')
                        return (
                          <div key={a.id} className="flex items-center gap-3 rounded-lg bg-sand/70 px-5 py-4 text-sm text-[#38443d]">
                            <Icon className="h-5 w-5 shrink-0 text-gold-500" aria-hidden="true" />
                            <span>{a.name}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </Section>
          </>
        )}
      </QueryState>
    </>
  )
}

export function Facilities() {
  const q = useItems('facility')
  return (<><Seo title="Facilities" path="/facilities" /><PageHero title="Facilities & Amenities" sub="Everything you need for a comfortable stay." />
    <Section><QueryState q={q as any} empty={{ show: !q.data?.length, text: 'Facilities will appear here once published.' }}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{q.data?.map((f) => <article key={f.id} className="overflow-hidden rounded-xl border border-sand bg-white"><Img media={f.image} className="aspect-[16/10] w-full" label={f.title} /><div className="p-5"><h3 className="text-2xl font-semibold text-forest-800">{f.title}</h3><p className="mt-2 text-sm text-[#4b5750]">{f.body}</p></div></article>)}</div></QueryState></Section></>)
}

const RESTAURANT_DISHES: Array<[string, number]> = [
  ['Fufu with Fish / Cow Meat Soup', 15000],
  ['Fufu with Goat Meat Soup Only', 17000],
  ['Fufu with Tilapia Only', 17000],
  ['Fufu with Live Chicken Soup', 17000],
  ['Fufu with Groundnut Soup and Live Chicken', 17000],
  ['Fufu with Palm Nut Soup and Live Chicken', 17000],
  ['Fried Rice / Jollof Rice with Chicken', 13000],
  ['Fried Rice / Jollof Rice with Fish', 15000],
  ['Fried Rice / Jollof Rice with Tilapia', 16000],
  ['Plain Rice with Chicken Stew', 13000],
  ['Assorted Fried Rice / Jollof Rice', 15000],
  ['Banku with Okro Stew / Soup together with Dry Fish and Cow Meat', 16000],
  ['Banku with Okro Stew / Soup together with Tuna and Cow Meat', 15000],
  ['Banku with Tilapia', 15000],
  ['Banku with Okro Soup and Live Chicken', 17000],
  ['Waakye with Meat / Fish Stew', 13000],
  ['Waakye with Meat / Fish Stew and Boiled Egg', 14000],
  ['Konkonte with Groundnut Soup and Live Chicken', 17000],
  ['Rice Ball with Live Chicken Soup', 17000],
  ['Rice Ball with Groundnut Soup and Live Chicken', 17000],
  ['Plain Rice with Tilapia Soup', 15000],
  ['Plain Rice with Cow Meat Soup', 13000],
  ['Plain Rice with Fish Soup', 13000],
  ['Plain Rice with Goat Soup', 15000],
  ['Plain Rice with Live Chicken Soup', 16000],
  ['Yam / Plantain with Palava Sauce and Fish', 13000],
  ['Yam / Plantain with Egg Sauce and Chicken', 12000],
  ['Eba with Tilapia and Pepper', 15000],
  ['Eba with Fish and Pepper', 13000],
  ['Yam Chips with Fish', 13000],
  ['Yam Chips with Tilapia', 15000],
  ['Yam Chips Chicken', 12000],
  ['Salad Only', 10000],
  ['Breakfast', 10000],
]

const SPECIAL_DISHES: Array<[string, number]> = [
  ['Pizza Small Size', 12000],
  ['Pizza Big Size', 16000],
  ['Chicken / Beef Noodles', 10000],
  ['Goat Pepper Soup Only', 10000],
  ['Plain Rice Only', 6000],
  ['Jollof Rice Only', 7000],
  ['Fried Egg Only', 1000],
  ['Tilapia Soup Only', 15000],
  ['Chicken Only', 7000],
  ['Live Chicken Soup Only', 12000],
  ['Fufu Only', 5000],
  ['Fish Only', 10000],
  ['Only Tilapia', 12000],
  ['Fish Pepper Soup Only', 10000],
]

export function Restaurant() {
  const c = useSection('restaurant').data?.content
  const dishes = c?.menu_highlights?.length
    ? c.menu_highlights
    : RESTAURANT_DISHES.map(([name, price_minor]) => ({ name, description: '', price_minor }))

  return (
    <>
      <Seo title="Restaurant & Bar" path="/restaurant" />
      <PageHero
        title={c?.title ?? 'Restaurant & Bar'}
        sub={c?.intro || 'Enjoy authentic Ghanaian dishes prepared fresh daily at our on-site restaurant, then unwind at the bar and lounge.'}
      />
      <Section>
        <div className="mx-auto max-w-4xl space-y-12">
          {c?.opening_hours && (
            <p className="flex items-start gap-2 text-[#38443d]">
              <Clock className="mt-0.5 h-5 w-5 text-gold-500" />
              <span className="whitespace-pre-line">{c.opening_hours}</span>
            </p>
          )}
          {c?.menu_url && (
            <Button asChild variant="gold">
              <a href={c.menu_url} target="_blank" rel="noreferrer">View restaurant menu</a>
            </Button>
          )}
          {!!c?.images?.length && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.images.slice(0, 3).map((m: any, i: number) => (
                <Img key={i} media={m} className="aspect-[16/10] w-full rounded-xl" label="Restaurant" />
              ))}
            </div>
          )}

          <div>
            <h2 className="mb-4 text-3xl font-semibold text-forest-800">Dishes</h2>
            <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white px-5 shadow-sm">
              {dishes.map((m: any, i: number) => (
                <li key={i} className="flex items-center justify-between gap-4 py-3.5">
                  <div>
                    <div className="font-medium text-[#1c2420]">{m.name}</div>
                    {m.description && <div className="text-sm text-[#5b665f]">{m.description}</div>}
                  </div>
                  {m.price_minor ? <div className="shrink-0 font-semibold text-forest-800">{money(m.price_minor)}</div> : null}
                </li>
              ))}
            </ul>
          </div>

          {!c?.menu_highlights?.length && (
            <div>
              <h2 className="mb-4 text-3xl font-semibold text-forest-800">Special Dishes</h2>
              <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white px-5 shadow-sm">
                {SPECIAL_DISHES.map(([name, price_minor], i) => (
                  <li key={i} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="font-medium text-[#1c2420]">{name}</div>
                    <div className="shrink-0 font-semibold text-forest-800">{money(price_minor)}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>
    </>
  )
}

export function Events() {
  const c = useSection('events').data?.content
  const items = useItems('event').data
  const venues = useEventVenues()
  const site = useSite().data
  const eventOptions = c?.services?.length ? c.services : items ?? []
  const phones: string[] = site?.profile?.phones ?? []
  return (<><Seo title="Events & Conferences" path="/events" />
    <PageHero title={c?.title ?? 'Events & Conferences'} sub="Find the right space for meetings, conferences, weddings and celebrations. Check venue availability and book your event date." />
    <Section>
      <Heading eyebrow="Daily venue hire" title="Choose your venue" desc="Compare capacity, fixed daily rates and available hours, then select a date for your event." />
      <QueryState q={venues as any} empty={{ show: venues.data?.length === 0, text: 'Event venues will appear here once they are published with a daily rate.' }}>
        {venues.data && <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{venues.data.map((venue: any) => <EventVenueCard key={venue.id} venue={venue} />)}</div>}
      </QueryState>
    </Section>
    {!!eventOptions.length && <Section tone="sand">
      <Heading eyebrow="Occasions" title="What are you planning?" desc="Our spaces can host a range of business gatherings and celebrations." center />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{eventOptions.map((option: any, index: number) => <article key={option.id ?? option.title ?? index} className="rounded-xl border border-sand bg-white p-5">
        <h3 className="text-xl font-semibold text-forest-800">{option.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4b5750]">{option.text ?? option.body}</p>
      </article>)}</div>
    </Section>}
    <Section>
      <div className="flex flex-col gap-5 rounded-2xl bg-forest-800 p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">Need a hand?</p>
          <h2 className="mt-2 text-2xl font-semibold">Let’s plan your event</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">Contact our team if you have questions about a venue, your event date or setup.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {phones[0] && <Button asChild variant="gold"><a href={`tel:${phones[0]}`}>Call {phones[0]}</a></Button>}
          <Button asChild variant="outline"><Link to="/contact">Contact us</Link></Button>
        </div>
      </div>
    </Section>
  </>)
}

function venueDefaultAmenities(capacity: number) {
  return [
    { id: 'guests', name: `Up to ${capacity} Guests` },
    { id: 'music', name: 'Music' },
    { id: 'chairs', name: 'Chiavari/Foldable Chairs' },
    { id: 'tables', name: 'Short/Long Tables' },
    { id: 'wifi', name: 'Free WiFi' },
  ]
}

export function EventVenueDetail() {
  const { slug = '' } = useParams()
  const venues = useEventVenues()
  const v = venues.data?.find((item: any) => item.slug === slug || item.id === slug)
  const imgs = v ? uniqueMedia(v.main_image, v.gallery_images) : []
  const venueAmenities: any[] = v?.amenities?.length ? v.amenities : v ? venueDefaultAmenities(v.capacity) : []
  const rate = v?.daily_rate_minor ?? v?.hourly_rate_minor

  return (
    <>
      <Seo title={v?.name?.trim()} description={v?.description} path={`/events/${slug}`} />
      <QueryState q={venues as any} empty={{ show: !venues.isLoading && !v, text: 'Event venue not found.' }}>
        {v && (
          <>
            <RoomCarousel imgs={imgs} name={v.name.trim()} />
            <Section>
              <div className="mx-auto max-w-4xl space-y-10">
                <div className="space-y-4">
                  <h1 className="text-4xl font-semibold text-forest-800 sm:text-5xl">{v.name.trim()}</h1>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-sand pb-6 pt-2 text-sm text-[#38443d]">
                    <span className="flex items-center gap-2"><Users className="h-4 w-4 text-forest-800" />Up to {v.capacity} Guests</span>
                    <span className="flex items-center gap-2"><Clock className="h-4 w-4 text-forest-800" />{v.opening_time} – {v.closing_time}</span>
                    <span className="flex items-center gap-2"><Wifi className="h-4 w-4 text-forest-800" />Free Wi-Fi</span>
                    <span className="flex items-center gap-2"><Wind className="h-4 w-4 text-forest-800" />Air Conditioning</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-3 text-center">
                  {rate ? (
                    <div className="text-sm text-[#5b665f]">
                      Starting from <span className="text-2xl font-semibold text-forest-800">{money(rate)}</span> <span>/ day</span>
                    </div>
                  ) : null}
                  <Button asChild variant="gold" size="lg" className="min-w-[220px] px-10">
                    <Link to={`/events/book?venue=${encodeURIComponent(v.id)}`}>Book This Venue</Link>
                  </Button>
                  <p className="text-xs text-[#7a847e]">Fixed daily hire rate. Applicable taxes are shown at booking.</p>
                </div>

                {v.description && (
                  <div className="text-[15px] leading-relaxed text-[#38443d]">
                    <Prose text={v.description} />
                  </div>
                )}

                <div className="border-t border-sand pt-8">
                  <h2 className="mb-6 text-2xl font-semibold text-forest-800 sm:text-3xl">Venue Amenities</h2>
                  <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
                    {venueAmenities.map((a: any) => {
                      const Icon = amenityIcon(a.name ?? '')
                      return (
                        <li key={a.id ?? a.name} className="flex items-center gap-3 text-sm text-[#38443d]">
                          <Icon className="h-5 w-5 shrink-0 text-gold-500" aria-hidden="true" />
                          <span>{a.name}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </Section>
          </>
        )}
      </QueryState>
    </>
  )
}

export function Gallery() {
  const q = useGallery()
  const [open, setOpen] = useState<any>(null)
  return (<><Seo title="Gallery" path="/gallery" /><PageHero title="Gallery" sub="Explore New Leaders Hotel & Events Centre." />
    <Section><QueryState q={q as any} empty={{ show: !q.data?.length, text: 'No published media is available in the Media Library.' }}>
      {!!q.data?.length && <GallerySlideshow images={q.data} onOpen={setOpen} />}
    </QueryState>
      {open && <div className="animate-fade-in fixed inset-0 z-50 grid place-items-center bg-black/90 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}><button className="absolute right-4 top-4 text-white" aria-label="Close"><X /></button>{open.media_type === 'video' ? <video src={open.url} controls autoPlay playsInline aria-label={open.alt_text ?? open.title ?? 'Video'} className="max-h-[90vh] max-w-full rounded" onClick={(e) => e.stopPropagation()} /> : <img src={open.variants?.lg ?? open.url} alt={open.alt_text ?? open.title ?? ''} className="max-h-[90vh] max-w-full rounded" />}</div>}</Section></>)
}

export function Offers() {
  const q = useOffers()
  return (<><Seo title="Special Offers" path="/offers" /><PageHero title="Special Offers" />
    <Section><QueryState q={q as any} empty={{ show: !q.data?.length, text: 'There are no special offers at the moment. Please check back soon.' }}>
      <div className="mx-auto grid max-w-4xl gap-6">{q.data?.map((o) => <article key={o.id} className="rounded-2xl border border-sand bg-white p-6 shadow-sm sm:p-8"><div className="space-y-3"><h2 className="text-3xl font-semibold text-forest-800">{o.title}</h2><div className="whitespace-pre-line leading-relaxed text-[#4b5750]">{o.description}</div>
        {o.code && !o.hide_code && <p className="text-sm">Promo code: <b className="rounded bg-gold-300/30 px-2 py-0.5">{o.code}</b></p>}{o.valid_to && <p className="text-xs text-[#7a847e]">Valid until {o.valid_to}</p>}
        <Button asChild variant="gold" className="mt-2"><Link to="/booking/search">Book now</Link></Button></div></article>)}</div></QueryState></Section></>)
}

export function Contact() {
  const { data: site } = useSite()
  const c = useSection('contact').data?.content
  const p = site?.profile
  const customMap = typeof c?.map_embed_url === 'string' && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(c.map_embed_url) ? c.map_embed_url : null
  const mapLocation = p?.latitude != null && p?.longitude != null
    ? `${p.latitude},${p.longitude}`
    : [p?.address, p?.town, p?.region, p?.country].filter(Boolean).join(', ')
  const src = customMap ?? (mapLocation ? `https://maps.google.com/maps?q=${encodeURIComponent(mapLocation)}&z=16&output=embed` : null)
  return (<><Seo title="Contact" path="/contact" /><PageHero title="Contact us" sub={c?.intro} />
    <Section>
      <div className="grid items-start gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
        <div className="space-y-6">
          <Heading eyebrow="Reach our team" title="Get in touch" desc="For reservations, event enquiries and guest support, contact New Leaders Hotel directly." />

          <div className="divide-y divide-sand overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
            {(p?.address || p?.town) && (
              <div className="flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-300/20"><MapPin className="h-5 w-5 text-gold-500" /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a847e]">Visit us</p><p className="mt-1 leading-relaxed text-[#38443d]">{[p.address, p.town, p.region, p.country].filter(Boolean).join(', ')}</p><p className="mt-0.5 text-sm text-[#5b665f]">6JW9+FGR, Old Tafo</p></div>
              </div>
            )}
            {!!p?.phones?.length && (
              <div className="flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-300/20"><Phone className="h-5 w-5 text-gold-500" /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a847e]">Call reception</p><div className="mt-1 flex flex-col gap-1">{p.phones.map((x: string) => {
                  const num = (x.match(/[+\d][\d\s()-]{5,}/)?.[0] ?? x).replace(/[^\d+]/g, '')
                  return <a key={x} href={`tel:${num}`} className="font-medium text-forest-800 hover:text-gold-600">{x}</a>
                })}</div></div>
              </div>
            )}
            {!!p?.emails?.length && (
              <div className="flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-300/20"><Mail className="h-5 w-5 text-gold-500" /></span>
                <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a847e]">Email us</p><div className="mt-1 flex flex-col gap-1">{p.emails.map((x: string) => <a key={x} href={`mailto:${x}`} className="break-all font-medium text-forest-800 hover:text-gold-600">{x}</a>)}</div></div>
              </div>
            )}
            {c?.opening_hours && (
              <div className="flex gap-4 p-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gold-300/20"><Clock className="h-5 w-5 text-gold-500" /></span>
                <div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a847e]">Opening hours</p><p className="mt-1 whitespace-pre-line leading-relaxed text-[#38443d]">{c.opening_hours}</p></div>
              </div>
            )}
          </div>

          {!p?.phones?.length && !p?.emails?.length && <Pending what="Contact details" />}
          {c?.directions && <Prose text={c.directions} />}
          <div className="flex flex-wrap gap-3">
            {c?.directions_url && <Button asChild variant="outline"><a href={c.directions_url} target="_blank" rel="noreferrer">Get directions</a></Button>}
            {c?.booking_url && <Button asChild variant="gold"><a href={c.booking_url} target="_blank" rel="noreferrer">Book with reception</a></Button>}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-sand bg-white p-2 shadow-lg">
          {src ? (
            <iframe title="New Leaders Hotel location" src={src} className="h-[520px] w-full rounded-xl border-0 lg:h-[620px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <div className="grid h-[520px] place-items-center rounded-xl bg-sand text-sm text-[#7a847e] lg:h-[620px]">Map will appear once the hotel adds it.</div>
          )}
        </div>
      </div>
    </Section></>)
}

export function FAQ() {
  const q = useItems('faq')
  const [open, setOpen] = useState<string | null>(null)
  return (<><Seo title="FAQs" path="/faq" /><PageHero title="Frequently asked questions" />
    <Section><Container className="max-w-3xl"><QueryState q={q as any} empty={{ show: !q.data?.length, text: 'FAQs will appear here once published.' }}>
      <div className="divide-y divide-sand rounded-xl border border-sand bg-white">{q.data?.map((f) => <div key={f.id}><button className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium text-forest-800" aria-expanded={open === f.id} onClick={() => setOpen(open === f.id ? null : f.id)}>{f.question}<ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open === f.id ? 'rotate-180' : ''}`} /></button>{open === f.id && <div className="px-5 pb-5 text-sm leading-relaxed text-[#4b5750]">{f.answer}</div>}</div>)}</div></QueryState></Container></Section></>)
}

export function Policy({ kind }: { kind: 'privacy' | 'terms' | 'cancellation' }) {
  const c = useSection(`policy.${kind}`).data?.content
  const site = useSite().data
  const titles = { privacy: 'Privacy Policy', terms: 'Terms & Conditions', cancellation: 'Cancellation Policy' }
  const path = { privacy: '/privacy-policy', terms: '/terms', cancellation: '/cancellation-policy' }[kind]
  const pol = site?.cancellation
  return (<><Seo title={titles[kind]} path={path} /><PageHero title={c?.title ?? titles[kind]} />
    <Section><Container className="max-w-3xl space-y-8">
      {kind === 'cancellation' && pol && <div className="rounded-xl border border-sand bg-white p-5 text-sm"><h2 className="mb-2 text-2xl font-semibold text-forest-800">How cancellation works</h2><ul className="list-disc space-y-1 pl-5 text-[#38443d]">
        {pol.non_refundable ? <li>Bookings are non-refundable.</li> : <><li>Free cancellation up to {pol.free_cancellation_hours} hours before check-in.</li><li>After that, a fee of {pol.late_fee_percent}% of the booking total applies.</li></>}</ul>{pol.description && <p className="mt-3 text-[#4b5750]">{pol.description}</p>}</div>}
      {c?.body ? <Prose text={c.body} /> : kind !== 'cancellation' ? <Pending what={titles[kind]} /> : null}</Container></Section></>)
}
