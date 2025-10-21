import { useEffect, useState } from 'react';
import { useAuth } from '../../Auth/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../Utils/firebase';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

interface Booking {
  id: string;
  tripId?: string;
  type: 'hotel' | 'trip' | 'activity' | 'other';
  name: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  status: 'upcoming' | 'completed' | 'cancelled' | string;
  price?: number;
  bookingReference?: string;
}

// Booking Card
const BookingCard = ({ booking }: { booking: Booking }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'upcoming':
        return 'bg-amber-100 text-amber-800 border border-amber-300';
      case 'completed':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border border-red-300';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'hotel':
        return '🏨';
      case 'trip':
        return '✈️';
      case 'activity':
        return '🎯';
      default:
        return '📅';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-2xl shadow-md p-5 border border-amber-100 hover:shadow-lg transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <span className="text-3xl">{getTypeIcon(booking.type)}</span>
          <div>
            <h3 className="font-semibold text-amber-900 text-lg">{booking.name}</h3>
            {booking.location && <p className="text-amber-700">{booking.location}</p>}
            <div className="mt-2 text-sm text-amber-600 space-y-1">
              <p>
                {format(booking.startDate, 'MMM dd, yyyy')} -{' '}
                {format(booking.endDate, 'MMM dd, yyyy')}
              </p>
              {booking.bookingReference && (
                <p className="text-xs opacity-80">Ref: {booking.bookingReference}</p>
              )}
            </div>
          </div>
        </div>
        <div className="text-right">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
              booking.status
            )}`}
          >
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
          {booking.price !== undefined && <p className="mt-3 font-semibold text-amber-800">${booking.price}</p>}
        </div>
      </div>
    </motion.div>
  );
};

// Main Bookings Component
const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserBookings = async () => {
      if (!user) {
        setError('User not authenticated');
        setLoading(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);

        if (!userDoc.exists()) {
          setBookings([]);
          setLoading(false);
          return;
        }

        const userData = userDoc.data();
        const bookingsArray: Booking[] = [];

        userData.trips?.forEach((trip: any) => {
          trip.accommodations?.forEach((acc: any) => {
            bookingsArray.push({
              id: `${trip.id}-acc-${acc.id || acc.name}`,
              tripId: trip.id,
              type: 'hotel',
              name: acc.name || 'Hotel',
              startDate: acc.checkIn?.toDate ? acc.checkIn.toDate() : new Date(acc.checkIn),
              endDate: acc.checkOut?.toDate ? acc.checkOut.toDate() : new Date(acc.checkOut),
              location: acc.address || 'Unknown location',
              status: acc.status || 'upcoming',
              price: acc.cost || 0,
              bookingReference: acc.bookingReference || '',
            });
          });

          trip.transports?.forEach((trans: any) => {
            bookingsArray.push({
              id: `${trip.id}-trans-${trans.id || trans.from}`,
              tripId: trip.id,
              type: 'trip',
              name: `${trans.type || 'Transport'} from ${trans.from || ''} to ${trans.to || ''}`,
              startDate: new Date(`${trans.departureDate}T${trans.departureTime}`),
              endDate: new Date(`${trans.arrivalDate}T${trans.arrivalTime}`),
              location: `${trans.from} → ${trans.to}`,
              status: trans.status || 'upcoming',
              price: trans.cost || 0,
              bookingReference: trans.bookingReference || '',
            });
          });

          trip.itinerary?.forEach((day: any) => {
            day.activities?.forEach((activity: any) => {
              bookingsArray.push({
                id: `${trip.id}-act-${activity.description}`,
                tripId: trip.id,
                type: 'activity',
                name: activity.description || 'Activity',
                startDate: new Date(`${day.date}T${activity.time}`),
                endDate: new Date(`${day.date}T${activity.time}`),
                location: activity.location || 'Unknown',
                status: activity.status || 'upcoming',
                price: activity.cost || 0,
                bookingReference: '',
              });
            });
          });
        });

        bookingsArray.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
        setBookings(bookingsArray);
        setError(null);
      } catch (err) {
        console.error('Error fetching bookings:', err);
        setError('Failed to load bookings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserBookings();
  }, [user]);

  if (loading) return <LoadingPlaceholder />;
  if (error) return <ErrorMessage error={error} />;

  // Separate bookings
  const upcomingBookings = bookings.filter(b => b.status.toLowerCase() === 'upcoming');
  const pastBookings = bookings.filter(b => b.status.toLowerCase() === 'completed' || b.status.toLowerCase() === 'cancelled');

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
      <div className="max-w-4xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-3xl font-bold text-amber-900 mb-6 text-center"
        >
          My Bookings
        </motion.h1>

        {/* Upcoming */}
        <BookingSection title="Upcoming Bookings" bookings={upcomingBookings} />

        {/* Past */}
        <BookingSection title="Past Bookings" bookings={pastBookings} />
      </div>
    </div>
  );
};

// Booking Section Component
const BookingSection = ({ title, bookings }: { title: string, bookings: Booking[] }) => (
  <div className="mb-8">
    <motion.h2
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="text-xl font-semibold text-amber-800 mb-4"
    >
      {title}
    </motion.h2>

    {bookings.length === 0 ? (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-6 bg-amber-100/50 rounded-2xl shadow-inner border border-amber-200"
      >
        <p className="text-amber-700 font-medium">No bookings in this section.</p>
      </motion.div>
    ) : (
      <div className="space-y-5">
        {bookings.map(b => <BookingCard key={b.id} booking={b} />)}
      </div>
    )}
  </div>
);

// Loading & Error Components
const LoadingPlaceholder = () => (
  <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
    <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
      {[1,2,3].map(i => <div key={i} className="bg-amber-100/50 rounded-2xl p-6 h-32 shadow-sm"></div>)}
    </div>
  </div>
);

const ErrorMessage = ({ error }: { error: string }) => (
  <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
    <div className="max-w-4xl mx-auto">
      <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded-xl shadow-sm">
        <p>{error}</p>
      </div>
    </div>
  </div>
);

export default Bookings;
