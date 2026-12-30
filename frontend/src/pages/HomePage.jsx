import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CalendarCheck, Clock, Sparkles } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';

export default function HomePage({ user }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      <section className="relative overflow-hidden rounded-2xl bg-forest text-white p-6 sm:p-12 shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-accent/25 blur-3xl"
        />
        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Live Table Reservations
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Reserve Your Table in Seconds
          </h1>
          <p className="text-sm sm:text-base text-stone-200">
            Pick your date, time slot, and party size to see real-time table availability.
            Hosts can manage the live floor, walk-ins, and reservations effortlessly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link to="/book" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-amber-accent hover:bg-amber-700 text-white">
                Book a Table
              </Button>
            </Link>
            {!user && (
              <Link to="/login" className="w-full sm:w-auto">
                <Button variant="secondary" className="w-full sm:w-auto bg-white text-forest hover:bg-stone-100">
                  Sign In / Sign Up
                </Button>
              </Link>
            )}
            {user?.role === 'host' && (
              <Link to="/host" className="w-full sm:w-auto">
                <Button variant="secondary" className="w-full sm:w-auto bg-white text-forest hover:bg-stone-100">
                  Open Live Floor
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="space-y-2">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-forest flex items-center justify-center">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-ink">Instant Availability</h2>
          <p className="text-sm text-muted">
            View only open tables that fit your party size for your chosen date and time slot.
          </p>
        </Card>
        <Card className="space-y-2">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-accent flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-ink">Manage Bookings</h2>
          <p className="text-sm text-muted">
            Guests can view upcoming reservations and cancel anytime before arrival.
          </p>
        </Card>
        <Card className="space-y-2">
          <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-ink">Live Host Floor</h2>
          <p className="text-sm text-muted">
            Real-time floor status updates via WebSockets for arrivals, walk-ins, and table turns.
          </p>
        </Card>
      </section>
    </motion.div>
  );
}
