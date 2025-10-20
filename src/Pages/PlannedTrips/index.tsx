import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { db, auth } from '../../Utils/firebase';
import { doc, setDoc, Timestamp, arrayUnion, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import TripExpenses from './TripExpenses';
import TripDetails from './components/TripDetails';
import AccommodationPlanner from './components/AccommodationPlanner';
import DailyItinerary from './components/DailyItinerary';
import TransportManager from './components/TransportManager';
import PackingList from './components/PackingList';

interface TripExpense {
  category: 'travel' | 'food' | 'stay' | 'activities' | 'other';
  amount: number;
  description: string;
}

interface Accommodation {
  id: string;
  name: string;
  checkIn: string;
  checkOut: string;
  cost: number;
  address: string;
  bookingReference?: string;
  notes?: string;
}

interface Activity {
  id: string;
  time: string;
  description: string;
  location: string;
  cost: number;
  notes?: string;
}

interface DayPlan {
  date: string;
  activities: Activity[];
}

interface Transport {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'car' | 'other';
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  cost: number;
  bookingReference?: string;
  notes?: string;
}

interface PackingItem {
  id: string;
  name: string;
  category: 'essentials' | 'clothing' | 'toiletries' | 'electronics' | 'documents' | 'other';
  quantity: number;
  packed: boolean;
  notes?: string;
}

interface Trip {
  id: string;
  destination: string;
  startDate: Timestamp;
  endDate: Timestamp;
  expenses: TripExpense[];
  accommodations: Accommodation[];
  itinerary: DayPlan[];
  transports: Transport[];
  packingList: PackingItem[];
  notes: string;
  totalBudget: number;
  createdAt: Timestamp;
}

const PlannedTrips: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewTripForm, setShowNewTripForm] = useState(false);
  const [newTrip, setNewTrip] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    notes: '',
    totalBudget: '',
    expenses: [] as TripExpense[],
    accommodations: [] as Accommodation[],
    itinerary: [] as DayPlan[],
    transports: [] as Transport[],
    packingList: [] as PackingItem[]
  });
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrips = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate('/login');
        return;
      }

      try {
        const tripsRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(tripsRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setTrips(userData?.trips || []);
        }
      } catch (error) {
        console.error('Error fetching trips:', error);
        toast.error('Failed to load trips');
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [navigate]);

  const handleAddTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    try {
      const tripData = {
        ...newTrip,
        totalBudget: Number(newTrip.totalBudget) || 0,
        userId: user.uid,
        createdAt: Timestamp.now(),
        startDate: Timestamp.fromDate(new Date(newTrip.startDate)),
        endDate: Timestamp.fromDate(new Date(newTrip.endDate)),
        id: crypto.randomUUID()
      };

      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      if (userDoc.exists()) {
        await setDoc(userRef, { trips: arrayUnion(tripData) }, { merge: true });
      } else {
        await setDoc(userRef, { trips: [tripData] });
      }

      setTrips(prev => [tripData, ...prev]);
      setShowNewTripForm(false);
      setNewTrip({
        destination: '',
        startDate: '',
        endDate: '',
        notes: '',
        totalBudget: '',
        expenses: [],
        accommodations: [],
        itinerary: [],
        transports: [],
        packingList: []
      });

      toast.success('Trip added successfully!');
    } catch (error) {
      console.error('Error adding trip:', error);
      toast.error('Failed to add trip');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100 p-4 sm:p-6 pb-24">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
          <h1 className="text-3xl font-bebas text-amber-800">Planned Trips</h1>
          <button
            onClick={() => setShowNewTripForm(true)}
            className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-5 py-2 rounded-xl font-poppins hover:from-amber-600 hover:to-orange-700 transition-all shadow-md"
          >
            + New Trip
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-amber-600"></div>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-amber-800 font-poppins mb-4">No trips planned yet</p>
            <button
              onClick={() => setShowNewTripForm(true)}
              className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-6 py-2 rounded-xl font-poppins hover:from-amber-600 hover:to-orange-700 transition-all shadow-md"
            >
              Plan Your First Trip
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {trips.map(trip => (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/60 backdrop-blur-md shadow-sm border border-amber-200 rounded-2xl p-6 transition hover:shadow-lg"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bebas text-amber-900 mb-2">{trip.destination}</h2>
                    <div className="font-poppins text-sm text-amber-800">
                      <p>
                        {trip.startDate.toDate().toLocaleDateString()} - {trip.endDate.toDate().toLocaleDateString()}
                      </p>
                      <p className="mt-2 font-medium">Budget: ${trip.totalBudget}</p>
                      {trip.notes && <p className="mt-2 italic">{trip.notes}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedTrip(selectedTrip?.id === trip.id ? null : trip)}
                    className="mt-2 sm:mt-0 text-sm font-poppins text-amber-700 hover:text-amber-900 transition"
                  >
                    {selectedTrip?.id === trip.id ? 'Hide Details' : 'Show Details'}
                  </button>
                </div>

                {selectedTrip?.id === trip.id && (
                  <div className="space-y-6 border-t border-amber-200 pt-4">
                    <TripDetails
                      destination={trip.destination}
                      startDate={trip.startDate.toDate().toISOString().split('T')[0]}
                      endDate={trip.endDate.toDate().toISOString().split('T')[0]}
                      totalBudget={trip.totalBudget}
                      notes={trip.notes}
                      onUpdate={() => {}}
                      remainingBudget={trip.totalBudget}
                    />
                    <AccommodationPlanner accommodations={trip.accommodations || []} onUpdate={() => {}} onCostChange={() => {}} />
                    <DailyItinerary
                      startDate={trip.startDate.toDate().toISOString().split('T')[0]}
                      endDate={trip.endDate.toDate().toISOString().split('T')[0]}
                      itinerary={trip.itinerary || []}
                      onUpdate={() => {}}
                      onCostChange={() => {}}
                    />
                    <TransportManager transports={trip.transports || []} onUpdate={() => {}} onCostChange={() => {}} />
                    <PackingList items={trip.packingList || []} onUpdate={() => {}} />
                    <TripExpenses tripId={trip.id} expenses={trip.expenses || []} onUpdate={() => {}} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {showNewTripForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100 rounded-2xl p-6 w-full max-w-md shadow-lg border border-amber-200"
            >
              <h2 className="text-2xl font-bebas text-amber-900 mb-4">Plan New Trip</h2>
              <form onSubmit={handleAddTrip} className="space-y-4">
                <div>
                  <label className="block text-sm font-poppins text-amber-900 mb-1">Destination</label>
                  <input
                    type="text"
                    value={newTrip.destination}
                    onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                    className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white/80 focus:ring-2 focus:ring-amber-500 outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-poppins text-amber-900 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={newTrip.startDate}
                      onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                      className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white/80 focus:ring-2 focus:ring-amber-500 outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-poppins text-amber-900 mb-1">End Date</label>
                    <input
                      type="date"
                      value={newTrip.endDate}
                      onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                      className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white/80 focus:ring-2 focus:ring-amber-500 outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-poppins text-amber-900 mb-1">Total Budget</label>
                  <input
                    type="number"
                    value={newTrip.totalBudget}
                    onChange={(e) => setNewTrip({ ...newTrip, totalBudget: e.target.value })}
                    className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white/80 focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-poppins text-amber-900 mb-1">Notes</label>
                  <textarea
                    value={newTrip.notes}
                    onChange={(e) => setNewTrip({ ...newTrip, notes: e.target.value })}
                    className="w-full px-4 py-2 border border-amber-300 rounded-lg bg-white/80 focus:ring-2 focus:ring-amber-500 outline-none"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewTripForm(false)}
                    className="px-4 py-2 border border-amber-300 rounded-lg bg-white/80 text-amber-800 hover:bg-amber-100 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg hover:from-amber-600 hover:to-orange-700 transition shadow-md"
                  >
                    Save Trip
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default PlannedTrips;
