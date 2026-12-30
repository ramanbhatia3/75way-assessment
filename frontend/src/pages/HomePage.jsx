import { Link } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';

export default function HomePage({ user }) {
  return (
    <div className="space-y-8">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center space-y-4">
        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight">
          Reserve Your Table in Seconds
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Pick your date, time slot, and party size to see real-time table availability.
          Hosts can manage the live floor, walk-ins, and reservations effortlessly.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/book" className="w-full sm:w-auto">
            <Button className="w-full sm:w-auto">Book a Table</Button>
          </Link>
          {!user && (
            <Link to="/login" className="w-full sm:w-auto">
              <Button variant="secondary" className="w-full sm:w-auto">
                Sign In / Sign Up
              </Button>
            </Link>
          )}
          {user?.role === 'host' && (
            <Link to="/host" className="w-full sm:w-auto">
              <Button variant="secondary" className="w-full sm:w-auto">
                Open Live Floor
              </Button>
            </Link>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900">Instant Availability</h2>
          <p className="text-sm text-slate-600">
            View only open tables that fit your party size for your chosen date and time slot.
          </p>
        </Card>
        <Card className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900">Manage Bookings</h2>
          <p className="text-sm text-slate-600">
            Guests can view upcoming and past reservations and cancel anytime before arrival.
          </p>
        </Card>
        <Card className="space-y-2">
          <h2 className="text-base font-semibold text-slate-900">Live Host Floor</h2>
          <p className="text-sm text-slate-600">
            Real-time floor status updates via WebSockets for arrivals, walk-ins, and table turns.
          </p>
        </Card>
      </section>
    </div>
  );
}
