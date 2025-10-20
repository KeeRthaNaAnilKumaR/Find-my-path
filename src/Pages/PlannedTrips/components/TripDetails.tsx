import React from 'react';

interface TripDetailsProps {
  destination: string;
  startDate: string;
  endDate: string;
  totalBudget: number;
  notes: string;
  onUpdate: (field: string, value: string | number) => void;
  remainingBudget: number;
}

const TripDetails: React.FC<TripDetailsProps> = ({
  destination,
  startDate,
  endDate,
  totalBudget,
  notes,
  onUpdate,
  remainingBudget,
}) => {
  // Fix for budget change
  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onUpdate('totalBudget', value === '' ? '' : Number(value));
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-100 to-orange-50 rounded-2xl p-8 shadow-xl space-y-6 font-poppins transition-all duration-500">
      <h2 className="text-3xl font-bebas text-amber-900 mb-4 tracking-wide">
        ✈️ Trip Details
      </h2>

      {/* Input fields grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Destination */}
        <div>
          <label className="block text-sm font-semibold text-amber-800 mb-2">
            Destination
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => onUpdate('destination', e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white/90 shadow-inner border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-400 transition-all"
            placeholder="Enter your dream destination 🌍"
            required
          />
        </div>

        {/* Total Budget */}
        <div>
          <label className="block text-sm font-semibold text-amber-800 mb-2">
            Total Budget
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="number"
              value={totalBudget}
              onChange={handleBudgetChange}
              className="flex-1 px-4 py-2 rounded-lg bg-white/90 shadow-inner border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-400 transition-all"
              placeholder="Enter budget"
            />
            <div className="text-sm font-semibold text-amber-900 bg-amber-100 px-3 py-2 rounded-lg shadow-inner">
              <p>Remaining:</p>
              <p
                className={`font-bold ${
                  remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                ${remainingBudget}
              </p>
            </div>
          </div>
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-sm font-semibold text-amber-800 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => onUpdate('startDate', e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white/90 shadow-inner border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
            required
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-semibold text-amber-800 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onUpdate('endDate', e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white/90 shadow-inner border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
            required
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-amber-800 mb-2">
          Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => onUpdate('notes', e.target.value)}
          className="w-full px-4 py-2 rounded-lg bg-white/90 shadow-inner border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-amber-400 transition-all"
          rows={3}
          placeholder="Write your travel plans or reminders 🗒️"
        />
      </div>

      {/* Duration Block */}
      <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-5 rounded-2xl shadow-md text-white">
        <h3 className="font-bebas text-xl mb-2 tracking-wide">
          ⏳ Trip Duration
        </h3>
        <p className="font-poppins text-base">
          {startDate && endDate ? (
            <>
              {Math.ceil(
                (new Date(endDate).getTime() -
                  new Date(startDate).getTime()) /
                  (1000 * 60 * 60 * 24)
              )}{' '}
              days
            </>
          ) : (
            'Select dates to see duration'
          )}
        </p>
      </div>
    </div>
  );
};

export default TripDetails;
