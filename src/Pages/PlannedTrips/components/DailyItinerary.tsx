import React, { useState } from "react";
import { motion } from "framer-motion";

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

interface DailyItineraryProps {
  startDate: string;
  endDate: string;
  itinerary: DayPlan[];
  onUpdate: (itinerary: DayPlan[]) => void;
  onCostChange: (totalCost: number) => void;
}

const DailyItinerary: React.FC<DailyItineraryProps> = ({
  startDate,
  endDate,
  itinerary,
  onUpdate,
  onCostChange,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivity, setNewActivity] = useState<Omit<Activity, "id">>({
    time: "",
    description: "",
    location: "",
    cost: 0,
    notes: "",
  });

  // ✅ FIXED generateDateRange
  const generateDateRange = () => {
    const dates: string[] = [];
    const start = new Date(startDate);
    const end = new Date(endDate);
    let current = new Date(start);

    while (current <= end) {
      dates.push(current.toISOString().split("T")[0]);
      current.setDate(current.getDate() + 1);
    }

    return dates;
  };

  const handleAddActivity = () => {
    if (!selectedDate) return;

    const activity: Activity = {
      ...newActivity,
      id: Date.now().toString(),
    };

    const updatedItinerary = [...itinerary];
    const dayIndex = updatedItinerary.findIndex(
      (day) => day.date === selectedDate
    );

    if (dayIndex === -1) {
      updatedItinerary.push({
        date: selectedDate,
        activities: [activity],
      });
    } else {
      updatedItinerary[dayIndex].activities.push(activity);
      updatedItinerary[dayIndex].activities.sort((a, b) =>
        a.time.localeCompare(b.time)
      );
    }

    onUpdate(updatedItinerary);
    onCostChange(getTotalCost(updatedItinerary));

    // Reset form
    setShowAddActivity(false);
    setSelectedDate("");
    setNewActivity({
      time: "",
      description: "",
      location: "",
      cost: 0,
      notes: "",
    });
  };

  const handleDeleteActivity = (date: string, activityId: string) => {
    const updatedItinerary = itinerary
      .map((day) => {
        if (day.date === date) {
          return {
            ...day,
            activities: day.activities.filter(
              (activity) => activity.id !== activityId
            ),
          };
        }
        return day;
      })
      .filter((day) => day.activities.length > 0);

    onUpdate(updatedItinerary);
    onCostChange(getTotalCost(updatedItinerary));
  };

  const getTotalCost = (plans: DayPlan[]) => {
    return plans.reduce(
      (total, day) =>
        total +
        day.activities.reduce((dayTotal, activity) => dayTotal + activity.cost, 0),
      0
    );
  };

  const dateRange = startDate && endDate ? generateDateRange() : [];

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-100 to-orange-50 rounded-2xl p-8 shadow-lg space-y-6 font-poppins transition-all duration-500 border border-amber-200">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bebas text-amber-900">🗓️ Daily Itinerary</h2>
        <button
          onClick={() => setShowAddActivity(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg font-poppins shadow-md hover:shadow-lg hover:scale-105 transition-all text-sm"
          disabled={!startDate || !endDate}
        >
          + Add Activity
        </button>
      </div>

      {/* Info Message */}
      {!startDate || !endDate ? (
        <p className="text-amber-800/80 italic text-sm">
          ⚠️ Please set trip dates to plan your itinerary.
        </p>
      ) : (
        <div className="space-y-6">
          {dateRange.map((date) => {
            const dayPlan = itinerary.find((day) => day.date === date);
            return (
              <motion.div
                key={date}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/90 border border-amber-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
              >
                <h3 className="font-bebas text-xl text-amber-800 mb-3 tracking-wide">
                  {new Date(date).toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })}
                </h3>

                {dayPlan?.activities.length ? (
                  <div className="space-y-3">
                    {dayPlan.activities.map((activity) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gradient-to-r from-orange-50 to-amber-50 border-l-4 border-amber-400 p-4 rounded-lg shadow-inner"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 font-medium text-amber-900">
                              <span>{activity.time}</span>
                              <span>•</span>
                              <span>{activity.description}</span>
                            </div>
                            <p className="text-sm text-amber-700">
                              📍 {activity.location}
                            </p>
                            {activity.notes && (
                              <p className="text-sm text-amber-600 mt-1">
                                📝 {activity.notes}
                              </p>
                            )}
                            {activity.cost > 0 && (
                              <p className="text-sm font-semibold text-amber-800 mt-1">
                                💰 Cost: ${activity.cost}
                              </p>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteActivity(date, activity.id)}
                            className="text-red-500 hover:text-red-700 text-sm font-medium transition-all"
                          >
                            Delete
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-amber-600 italic">
                    No activities planned for this day.
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Activity Modal */}
      {showAddActivity && (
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
            <h3 className="text-2xl font-bebas text-amber-900 mb-4">
              ✨ Add New Activity
            </h3>
            <div className="space-y-4">
              {/* Date */}
              <div>
                <label className="block text-sm font-semibold text-amber-800 mb-1">
                  Date
                </label>
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner transition-all"
                >
                  <option value="">Select a date</option>
                  {dateRange.map((date) => (
                    <option key={date} value={date}>
                      {new Date(date).toLocaleDateString(undefined, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </option>
                  ))}
                </select>
              </div>

              {/* Time, Description, Location, Cost, Notes */}
              {["time", "description", "location", "cost", "notes"].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-amber-800 mb-1 capitalize">
                    {field === "notes" ? "Notes" : field}
                  </label>
                  {field === "notes" ? (
                    <textarea
                      value={(newActivity as any)[field]}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          [field]: e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner transition-all"
                      rows={3}
                      placeholder="Add notes 📝"
                    />
                  ) : (
                    <input
                      type={
                        field === "cost"
                          ? "number"
                          : field === "time"
                          ? "time"
                          : "text"
                      }
                      value={(newActivity as any)[field]}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          [field]:
                            field === "cost"
                              ? Number(e.target.value)
                              : e.target.value,
                        }))
                      }
                      className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner transition-all"
                      placeholder={
                        field === "description"
                          ? "e.g., Visit Eiffel Tower 🗼"
                          : field === "location"
                          ? "e.g., Paris, France 🇫🇷"
                          : ""
                      }
                      min={field === "cost" ? 0 : undefined}
                    />
                  )}
                </div>
              ))}

              {/* Buttons */}
              <div className="flex justify-end gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddActivity(false)}
                  className="px-4 py-2 bg-white text-amber-800 border border-amber-300 rounded-lg font-semibold hover:bg-amber-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddActivity}
                  disabled={!selectedDate}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Total Cost */}
      {itinerary.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-inner border border-amber-100 mt-4">
          <div className="flex justify-between items-center">
            <p className="font-medium text-amber-900">Total Trip Cost 💰</p>
            <p className="font-bebas text-amber-700 text-2xl">
              ${getTotalCost(itinerary)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyItinerary;
