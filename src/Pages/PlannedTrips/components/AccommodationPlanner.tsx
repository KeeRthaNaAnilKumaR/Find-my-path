import React, { useState } from 'react';
import { motion } from 'framer-motion';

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

interface AccommodationPlannerProps {
  accommodations: Accommodation[];
  onUpdate: (accommodations: Accommodation[]) => void;
  onCostChange: (totalCost: number) => void;
}

const AccommodationPlanner: React.FC<AccommodationPlannerProps> = ({
  accommodations,
  onUpdate,
  onCostChange,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAccommodation, setNewAccommodation] = useState<Omit<Accommodation, 'id'>>({
    name: '',
    checkIn: '',
    checkOut: '',
    cost: 0,
    address: '',
    bookingReference: '',
    notes: '',
  });

  const handleAdd = () => {
    const accommodation: Accommodation = {
      ...newAccommodation,
      id: Date.now().toString(),
    };

    const updatedAccommodations = [...accommodations, accommodation];
    onUpdate(updatedAccommodations);
    onCostChange(getTotalCost(updatedAccommodations));

    setShowAddForm(false);
    setNewAccommodation({
      name: '',
      checkIn: '',
      checkOut: '',
      cost: 0,
      address: '',
      bookingReference: '',
      notes: '',
    });
  };

  const handleDelete = (id: string) => {
    const updatedAccommodations = accommodations.filter((acc) => acc.id !== id);
    onUpdate(updatedAccommodations);
    onCostChange(getTotalCost(updatedAccommodations));
  };

  const getTotalCost = (accs: Accommodation[]) => {
    return accs.reduce((total, acc) => total + acc.cost, 0);
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-100 to-orange-50 rounded-2xl p-8 shadow-xl space-y-6 font-poppins transition-all duration-500">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bebas text-amber-900">🏨 Accommodations</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg font-poppins shadow-md hover:shadow-lg hover:scale-105 transition-all text-sm"
        >
          + Add Accommodation
        </button>
      </div>

      {/* Accommodation List */}
      <div className="space-y-4">
        {accommodations.map((acc) => (
          <motion.div
            key={acc.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 border border-amber-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bebas text-xl text-amber-800 mb-1">{acc.name}</h3>
                <p className="text-sm text-amber-700">{acc.address}</p>
                <div className="mt-2 space-y-1">
                  <p className="text-sm">
                    <span className="font-medium">Check-in:</span> {new Date(acc.checkIn).toLocaleDateString()}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Check-out:</span> {new Date(acc.checkOut).toLocaleDateString()}
                  </p>
                  <p className="text-sm font-semibold text-amber-800">💰 Cost: ${acc.cost}</p>
                  {acc.bookingReference && (
                    <p className="text-sm text-amber-700">
                      <span className="font-medium">Booking Ref:</span> {acc.bookingReference}
                    </p>
                  )}
                </div>
                {acc.notes && (
                  <p className="mt-2 text-sm text-amber-600">📝 {acc.notes}</p>
                )}
              </div>
              <button
                onClick={() => handleDelete(acc.id)}
                className="text-red-500 hover:text-red-700 text-sm font-medium transition-all"
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Accommodation Modal */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-gradient-to-br from-orange-50 via-amber-100 to-orange-50 rounded-2xl p-6 w-full max-w-md shadow-2xl border border-amber-200"
          >
            <h3 className="text-2xl font-bebas text-amber-900 mb-4">✨ Add New Accommodation</h3>
            <div className="space-y-4">
              {['name','address','checkIn','checkOut','cost','bookingReference','notes'].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-amber-800 mb-1 capitalize">
                    {field === 'checkIn' ? 'Check-in Date' : field === 'checkOut' ? 'Check-out Date' : field === 'bookingReference' ? 'Booking Reference' : field === 'notes' ? 'Notes' : field}
                  </label>
                  {field === 'notes' ? (
                    <textarea
                      value={(newAccommodation as any)[field]}
                      onChange={(e) =>
                        setNewAccommodation((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner transition-all"
                      rows={3}
                      placeholder="Add notes 📝"
                    />
                  ) : (
                    <input
                      type={field === 'cost' ? 'number' : field.includes('check') ? 'date' : 'text'}
                      value={(newAccommodation as any)[field]}
                      onChange={(e) =>
                        setNewAccommodation((prev) => ({
                          ...prev,
                          [field]: field === 'cost' ? Number(e.target.value) : e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner transition-all"
                      min={field === 'cost' ? 0 : undefined}
                    />
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-white text-amber-800 border border-amber-300 rounded-lg font-semibold hover:bg-amber-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all"
                >
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Total Accommodation Cost */}
      {accommodations.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-inner border border-amber-100 mt-4">
          <div className="flex justify-between items-center">
            <p className="font-medium text-amber-900">Total Accommodation Cost 💰</p>
            <p className="font-bebas text-amber-700 text-2xl">${getTotalCost(accommodations)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccommodationPlanner;
