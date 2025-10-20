import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../Utils/firebase';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

// Booking card component
const BookingCard = ({ booking }: { booking: any }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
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
            <p className="text-amber-700">{booking.location}</p>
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
          <p className="mt-3 font-semibold text-amber-800">${booking.price}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Main Bookings component
const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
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
        const bookingsArray: any[] = [];

        userData.trips?.forEach((trip: any) => {
          trip.accommodations?.forEach((acc: any) => {
            bookingsArray.push({
              id: `${trip.id}-acc-${acc.id || acc.name}`,
              tripId: trip.id,
              type: 'hotel',
              name: acc.name,
              startDate: new Date(acc.checkIn),
              endDate: new Date(acc.checkOut),
              location: acc.address,
              status: 'upcoming',
              price: acc.cost,
              bookingReference: acc.bookingReference || '',
            });
          });

          trip.transports?.forEach((trans: any) => {
            bookingsArray.push({
              id: `${trip.id}-trans-${trans.id || trans.from}`,
              tripId: trip.id,
              type: 'trip',
              name: `${trans.type} from ${trans.from} to ${trans.to}`,
              startDate: new Date(`${trans.departureDate}T${trans.departureTime}`),
              endDate: new Date(`${trans.arrivalDate}T${trans.arrivalTime}`),
              location: `${trans.from} → ${trans.to}`,
              status: 'upcoming',
              price: trans.cost,
              bookingReference: trans.bookingReference || '',
            });
          });

          trip.itinerary?.forEach((day: any) => {
            day.activities?.forEach((activity: any) => {
              bookingsArray.push({
                id: `${trip.id}-act-${activity.description}`,
                tripId: trip.id,
                type: 'activity',
                name: activity.description,
                startDate: new Date(`${day.date}T${activity.time}`),
                endDate: new Date(`${day.date}T${activity.time}`),
                location: activity.location,
                status: 'upcoming',
                price: activity.cost,
                bookingReference: '',
              });
            });
          });
        });

        bookingsArray.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
        setBookings(bookingsArray);
        setError(null);
      } catch (error) {
        console.error('Error fetching user bookings:', error);
        setError('Failed to load bookings. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserBookings();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
        <div className="max-w-4xl mx-auto space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-amber-100/50 rounded-2xl p-6 h-32 shadow-sm"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded-xl shadow-sm">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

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

        {bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10 bg-amber-100/50 rounded-2xl shadow-inner border border-amber-200"
          >
            <p className="text-amber-700 font-medium">No bookings found yet!</p>
          </motion.div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;
