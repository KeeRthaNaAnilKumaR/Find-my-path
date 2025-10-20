import React, { useState } from 'react';
import { motion } from 'framer-motion';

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

interface TransportManagerProps {
  transports: Transport[];
  onUpdate: (transports: Transport[]) => void;
  onCostChange: (totalCost: number) => void;
}

const TRANSPORT_TYPES = [
  { value: 'flight', label: 'Flight ✈️' },
  { value: 'train', label: 'Train 🚂' },
  { value: 'bus', label: 'Bus 🚌' },
  { value: 'car', label: 'Car 🚗' },
  { value: 'other', label: 'Other 🚲' }
];

const TransportManager: React.FC<TransportManagerProps> = ({
  transports,
  onUpdate,
  onCostChange
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTransport, setNewTransport] = useState<Omit<Transport, 'id'>>({
    type: 'flight',
    from: '',
    to: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    cost: 0,
    bookingReference: '',
    notes: ''
  });

  const handleAdd = () => {
    const transport: Transport = {
      ...newTransport,
      id: Date.now().toString()
    };
    const updatedTransports = [...transports, transport];
    onUpdate(updatedTransports);
    onCostChange(getTotalCost(updatedTransports));
    setShowAddForm(false);
    setNewTransport({
      type: 'flight',
      from: '',
      to: '',
      departureDate: '',
      departureTime: '',
      arrivalDate: '',
      arrivalTime: '',
      cost: 0,
      bookingReference: '',
      notes: ''
    });
  };

  const handleDelete = (id: string) => {
    const updatedTransports = transports.filter(t => t.id !== id);
    onUpdate(updatedTransports);
    onCostChange(getTotalCost(updatedTransports));
  };

  const getTotalCost = (items: Transport[]) =>
    items.reduce((total, item) => total + item.cost, 0);

  return (
    <div className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-2xl p-6 space-y-4 shadow-md">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bebas text-amber-800 tracking-wide">
          Transportation
        </h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg font-poppins hover:shadow-lg hover:from-orange-400 hover:to-amber-400 transition-all text-sm"
        >
          + Add Transport
        </button>
      </div>

      <div className="space-y-4">
        {transports.map((transport) => (
          <motion.div
            key={transport.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/90 p-4 rounded-xl shadow-sm border border-amber-100 hover:shadow-md transition"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bebas text-lg text-amber-700">
                    {TRANSPORT_TYPES.find(t => t.value === transport.type)?.label}
                  </span>
                  <span className="text-sm text-amber-400">•</span>
                  <span className="text-sm font-semibold text-orange-600">
                    ${transport.cost}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                  <div>
                    <p className="text-amber-700">From:</p>
                    <p className="font-medium">{transport.from}</p>
                    <p className="text-amber-500">
                      {transport.departureDate} at {transport.departureTime}
                    </p>
                  </div>

                  <div>
                    <p className="text-amber-700">To:</p>
                    <p className="font-medium">{transport.to}</p>
                    <p className="text-amber-500">
                      {transport.arrivalDate} at {transport.arrivalTime}
                    </p>
                  </div>
                </div>

                {transport.bookingReference && (
                  <p className="mt-2 text-sm text-amber-700">
                    <span className="font-medium">Booking Ref:</span> {transport.bookingReference}
                  </p>
                )}

                {transport.notes && (
                  <p className="mt-2 text-sm text-amber-600 italic">{transport.notes}</p>
                )}
              </div>

              <button
                onClick={() => handleDelete(transport.id)}
                className="text-orange-600 hover:text-red-600 transition-colors font-semibold"
              >
                Delete
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {showAddForm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-gradient-to-br from-amber-50 to-orange-100 rounded-2xl p-6 w-full max-w-md shadow-xl border border-amber-100"
          >
            <h3 className="text-2xl font-bebas mb-4 text-amber-800">
              Add Transportation
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-poppins text-amber-800 mb-1">
                  Type
                </label>
                <select
                  value={newTransport.type}
                  onChange={(e) =>
                    setNewTransport(prev => ({
                      ...prev,
                      type: e.target.value as Transport['type']
                    }))
                  }
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
                  required
                >
                  {TRANSPORT_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/** Inputs for travel details */}
              {[
                ['From', 'from'],
                ['To', 'to']
              ].map(([label, field]) => (
                <div key={field}>
                  <label className="block text-sm font-poppins text-amber-800 mb-1">{label}</label>
                  <input
                    type="text"
                    value={(newTransport as any)[field]}
                    onChange={(e) =>
                      setNewTransport(prev => ({ ...prev, [field]: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-800 mb-1">
                    Departure Date
                  </label>
                  <input
                    type="date"
                    value={newTransport.departureDate}
                    onChange={(e) =>
                      setNewTransport(prev => ({ ...prev, departureDate: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-amber-800 mb-1">
                    Departure Time
                  </label>
                  <input
                    type="time"
                    value={newTransport.departureTime}
                    onChange={(e) =>
                      setNewTransport(prev => ({ ...prev, departureTime: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-amber-800 mb-1">
                    Arrival Date
                  </label>
                  <input
                    type="date"
                    value={newTransport.arrivalDate}
                    onChange={(e) =>
                      setNewTransport(prev => ({ ...prev, arrivalDate: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-amber-800 mb-1">
                    Arrival Time
                  </label>
                  <input
                    type="time"
                    value={newTransport.arrivalTime}
                    onChange={(e) =>
                      setNewTransport(prev => ({ ...prev, arrivalTime: e.target.value }))
                    }
                    className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-amber-800 mb-1">
                  Cost
                </label>
                <input
                  type="number"
                  value={newTransport.cost}
                  onChange={(e) =>
                    setNewTransport(prev => ({ ...prev, cost: Number(e.target.value) }))
                  }
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm text-amber-800 mb-1">
                  Booking Reference
                </label>
                <input
                  type="text"
                  value={newTransport.bookingReference}
                  onChange={(e) =>
                    setNewTransport(prev => ({ ...prev, bookingReference: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div>
                <label className="block text-sm text-amber-800 mb-1">
                  Notes
                </label>
                <textarea
                  value={newTransport.notes}
                  onChange={(e) =>
                    setNewTransport(prev => ({ ...prev, notes: e.target.value }))
                  }
                  className="w-full px-4 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-orange-400"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-orange-300 rounded-lg font-poppins text-orange-700 hover:bg-orange-100 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAdd}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-poppins hover:shadow-lg transition-all"
                >
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {transports.length > 0 && (
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-4 rounded-lg shadow-inner">
          <div className="flex justify-between items-center">
            <p className="font-poppins">Total Transport Cost</p>
            <p className="font-bebas text-2xl">${getTotalCost(transports)}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransportManager;
