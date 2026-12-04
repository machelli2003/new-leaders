import { Link } from 'react-router-dom'
import { LuArrowRight as ArrowRight, LuCalendarDays as CalendarDays, LuUsers as Users } from 'react-icons/lu'
import { Img } from '@/components/Img'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { useRooms } from './data'
import { Container, PageHero } from './Parts'

export function BookingHub() {
  const rooms = useRooms()
  const roomImage = rooms.data?.[0]?.main_image

  return (<><Seo title="Reserve a room" path="/book" /><PageHero title="Reserve a room" sub="Find the right room for your stay and book online." />
    <Container className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <article className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm md:grid md:grid-cols-2">
          <Img media={roomImage} className="aspect-[16/10] h-full w-full md:aspect-auto" label="Rooms and suites" />
          <div className="flex flex-col justify-center space-y-5 p-6 sm:p-10">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Accommodation</p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-forest-800 sm:text-4xl">Book a stay</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4b5750] sm:text-base">Find a room or suite for your visit. Search by check-in and check-out dates, then choose the rooms that suit your group.</p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-[#5b665f] sm:text-sm"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-gold-600" />Overnight dates</span><span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-gold-600" />Guest and room counts</span></div>
            <Button asChild variant="gold" size="lg" className="w-full sm:w-auto"><Link to="/booking/search">Find a room <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </article>
      </div>
      <p className="mt-8 text-center text-sm text-[#5b665f]">Manage bookings with your reference and email or WhatsApp number. <Link className="font-medium text-forest-800 underline underline-offset-2 hover:text-gold-700" to="/booking/lookup">Find an existing booking</Link></p>
    </Container>
  </>)
}
