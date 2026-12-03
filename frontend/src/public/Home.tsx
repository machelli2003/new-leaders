import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowRight as ArrowRight, LuBedDouble as BedDouble, LuCalendarDays as CalendarDays, LuCheck as Check, LuStar as Star } from 'react-icons/lu'
import { Button } from '@/components/ui/button'
import { Img } from '@/components/Img'
import { MediaPreview } from '@/components/MediaPreview'
import { Container, EventVenueCard, Heading, Section } from './Parts'
import { useEventVenues, useGallery, useItems, useOffers, useRooms, useSection } from './data'
import { Seo } from '@/components/Seo'

function SkeletonCards({ count = 3, cols = 'md:grid-cols-2 lg:grid-cols-3' }: { count?: number; cols?: string }) {
  return (
    <div className={`grid gap-6 ${cols}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-64 animate-pulse rounded-xl border border-sand bg-white/70" />
      ))}
    </div>
  )
}

export default function Home() {
  const [videoLoaded, setVideoLoaded] = useState(false)
  const hero = useSection('home.hero').data?.content
  const restaurant = useSection('restaurant').data?.content
  const events = useSection('events').data?.content
  const { data: allRooms } = useRooms(false)
  const { data: facilities, isLoading: facilitiesLoading } = useItems('facility')
  const { data: gallery } = useGallery()
  const { data: offers } = useOffers()
  const { data: testimonials } = useItems('testimonial')
  const { data: eventVenues, isLoading: venuesLoading } = useEventVenues()

  const bestRoom = allRooms?.find((r) => /luxurious/i.test(r.name)) ?? allRooms?.[0]
  const banner = hero?.banner_images?.[0]
  const diningImg = restaurant?.images?.[0]
  return (
    <>
      <Seo path="/" />

      <section className="relative isolate flex min-h-[86svh] flex-col overflow-hidden bg-neutral-900 text-white sm:min-h-[92svh]">
        {banner ? (
          <Img media={banner} eager sizes="100vw" className={`animate-ken-burns absolute inset-0 z-0 h-full w-full object-cover transition-opacity duration-700 ${videoLoaded ? 'opacity-0' : 'opacity-100'}`} />
        ) : (
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-neutral-950 via-neutral-800 to-neutral-700" aria-hidden />
        )}
        <iframe
          title="New Leaders Hotel video"
          src="https://www.youtube-nocookie.com/embed/e9jZyCXB-6I?autoplay=1&mute=1&controls=0&loop=1&playlist=e9jZyCXB-6I&playsinline=1&rel=0"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => setVideoLoaded(true)}
          className={`pointer-events-none absolute left-1/2 top-1/2 z-10 max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-700 ${videoLoaded ? 'opacity-100' : 'opacity-0'}`}
          style={{ width: 'max(135%, 240vh)', height: 'max(135%, 75.94vw)' }}
        />
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-r from-black/50 via-black/20 to-transparent" aria-hidden />
        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/35 via-transparent to-transparent" aria-hidden />

        <Container className="relative z-30 flex flex-1 flex-col justify-end pb-24 pt-36 sm:pb-28 sm:pt-40">
          <div className="animate-fade-up max-w-4xl">
            <h1 className="max-w-4xl font-display text-4xl font-normal leading-tight tracking-tight sm:text-5xl">
              {hero?.headline ?? 'A warm welcome to Akyem Tafo'}
            </h1>
          </div>
        </Container>
      </section>

      <section className="relative z-10 -mt-10 px-4 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-2xl border border-sand bg-white px-5 py-6 shadow-xl sm:px-8 sm:py-7 md:flex-row md:justify-between">
          <div className="text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Make a booking</p>
            <p className="mt-1 text-sm text-[#5b665f]">Choose what you would like to book.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild variant="default" size="lg" className="w-full sm:w-auto">
              <Link to="/booking/search"><BedDouble className="h-4 w-4" />Book a room</Link>
            </Button>
            <Button asChild variant="gold" size="lg" className="w-full sm:w-auto">
              <Link to="/events/book"><CalendarDays className="h-4 w-4" />Book the event centre</Link>
            </Button>
          </div>
        </div>
      </section>

      {!!offers?.length && (
        <Section tone="sand">
          <Heading eyebrow="Exclusive" title="Special Offers" desc="Make the most of your stay with our seasonal packages." center />
          <div className="grid gap-6 md:grid-cols-2">
            {offers.slice(0, 2).map((o) => (
              <div key={o.id} className="group overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg md:flex">
                <Img media={o.image} className="h-52 w-full object-cover md:h-auto md:w-2/5" />
                <div className="flex flex-col justify-between p-6">
                  <div>
                    <h3 className="text-2xl font-semibold text-forest-800">{o.title}</h3>
                    <p className="mt-2 text-sm text-[#4b5750]">{o.description}</p>
                    {o.code && !o.hide_code && (
                      <p className="mt-3 text-sm">
                        Promo code: <b className="rounded bg-gold-300/25 px-2 py-0.5 text-gold-600">{o.code}</b>
                      </p>
                    )}
                  </div>
                  <Button asChild variant="default" size="sm" className="mt-4 self-start">
                    <Link to="/offers">View Offer <ArrowRight className="h-3.5 w-3.5" /></Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <section className="relative isolate flex min-h-[520px] items-center overflow-hidden bg-neutral-900 py-24 text-center text-white sm:min-h-[600px] sm:py-32">
        {bestRoom?.main_image && (
          <Img media={bestRoom.main_image} className="absolute inset-0 -z-10 h-full w-full object-cover" sizes="100vw" label={bestRoom.name} />
        )}
        <div className="absolute inset-0 -z-10 bg-black/45" aria-hidden />
        <Container>
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold-300">Our Accommodation</p>
            <h2 className="font-serif text-4xl font-normal tracking-tight sm:text-5xl lg:text-6xl">
              Experience Comfort. Create Lasting Memories
            </h2>
            <p className="mx-auto mt-6 max-w-2xl font-serif text-lg leading-relaxed text-white/95 sm:text-xl">
              At New Leaders Hotel and Event Centre, we offer a welcoming retreat where quality service, stylish spaces and guest satisfaction come first. Whether you are here for work, an important occasion or a peaceful getaway, our well-equipped rooms and excellent facilities provide the perfect setting for an enjoyable visit. We look forward to making your time with us truly special.
            </p>
            <div className="mt-9">
              <Link
                to="/rooms"
                className="inline-flex items-center justify-center border border-white/90 bg-gold-500/90 px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-gold-600"
              >
                Explore Our Rooms
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <Heading
              eyebrow="Culinary"
              title={restaurant?.title ?? 'Restaurants & Dining'}
              desc={restaurant?.intro || 'Enjoy local cuisine at our on-site restaurant, then unwind at the rooftop bar and lounge with city views.'}
            />
            <Button asChild variant="default">
              <Link to="/restaurant">Explore dining <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
          <Img media={diningImg} className="aspect-[16/10] w-full rounded-2xl object-cover shadow-md" label="Restaurant & Dining" />
        </div>
      </Section>

      {(facilitiesLoading || !!facilities?.length) && (
        <Section tone="sand">
          <Heading
            eyebrow="Hospitality & Comfort"
            title="Facilities & Services"
            desc="Everything you need for a seamless, relaxing stay in Akyem Tafo."
            center
          />
          {facilities?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {facilities.slice(0, 8).map((f) => (
                <div key={f.id} className="flex gap-3 rounded-xl border border-sand bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-gold-500" />
                  <div>
                    <h3 className="font-sans text-base font-semibold text-forest-800">{f.title}</h3>
                    {f.body && <p className="mt-1 line-clamp-2 text-sm text-[#5b665f]">{f.body}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <SkeletonCards count={4} cols="sm:grid-cols-2 lg:grid-cols-4" />
          )}
          <div className="mt-8 text-center">
            <Button asChild variant="outline"><Link to="/facilities">All facilities</Link></Button>
          </div>
        </Section>
      )}

      <Section tone="sand">
        <Heading
          eyebrow="Conferences & Celebrations"
          title={events?.title ?? 'Meetings & Events'}
          desc="From meetings and conferences to engagements, weddings and parties, choose a venue that fits your event and book the date and hours that work for you."
        />
        {eventVenues?.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {eventVenues.map((venue: any) => <EventVenueCard key={venue.id} venue={venue} />)}
          </div>
        ) : venuesLoading ? (
          <SkeletonCards count={3} />
        ) : null}
        <div className="mt-8 text-center">
          <Button asChild variant="outline"><Link to="/events">Explore event details <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
      </Section>

      {!!gallery?.length && (
        <Section tone="sand">
          <Heading eyebrow="Gallery" title="A Glimpse of New Leaders Hotel" desc="Explore our rooms, grounds, dining, and event spaces." center />
          <div className="overflow-hidden rounded-xl py-2">
            <div className="animate-marquee gap-4">
              {[...gallery.slice(0, 10), ...gallery.slice(0, 10)].map((g, i) => (
                <Link key={`${g.id}-${i}`} to="/gallery" className="group h-56 w-72 shrink-0 overflow-hidden rounded-xl shadow-sm sm:h-64 sm:w-80">
                  <MediaPreview media={g} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" sizes="320px" />
                </Link>
              ))}
            </div>
          </div>
          <div className="mt-8 text-center">
            <Button asChild variant="default"><Link to="/gallery">Open full gallery slideshow</Link></Button>
          </div>
        </Section>
      )}

      {!!testimonials?.length && (
        <Section>
          <Heading eyebrow="Guests" title="What Guests Say" center />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="rounded-xl border border-sand bg-white p-6 shadow-xs">
                <div className="mb-2 flex text-gold-500">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <blockquote className="text-sm leading-relaxed text-[#38443d]">“{t.body}”</blockquote>
                <figcaption className="mt-3 text-sm font-medium text-forest-800">{t.author || t.title}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}

      <Section tone="dark">
        <div className="flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">Book Direct</p>
            <h2 className="text-4xl font-semibold sm:text-5xl">Ready for an Unforgettable Stay?</h2>
            <p className="mt-2 max-w-xl text-white/80">
              Check live availability and reserve your room at New Leaders Hotel & Events Centre in minutes.
            </p>
          </div>
          <Button asChild variant="gold" size="lg" className="shrink-0">
            <Link to="/booking/search">Book your stay <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      </Section>
    </>
  )
}
