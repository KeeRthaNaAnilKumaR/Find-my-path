import React, { useState } from "react";
import { motion } from "framer-motion";
import { db } from "../../Utils/firebase";
import { doc, updateDoc } from "firebase/firestore";
import toast from "react-hot-toast";

interface TripExpense {
  category: "travel" | "food" | "stay" | "activities" | "other";
  amount: number;
  description: string;
}

interface TripExpensesProps {
  tripId: string;
  expenses: TripExpense[];
  onUpdate: (expenses: TripExpense[]) => void;
}

const EXPENSE_CATEGORIES = [
  { value: "travel", label: "Travel 🚗", description: "Transportation, fuel, tickets" },
  { value: "food", label: "Food 🍽️", description: "Meals, snacks, drinks" },
  { value: "stay", label: "Stay 🏨", description: "Hotels, accommodations" },
  { value: "activities", label: "Activities 🎯", description: "Tours, entertainment, attractions" },
  { value: "other", label: "Other 📦", description: "Miscellaneous expenses" },
];

const TripExpenses: React.FC<TripExpensesProps> = ({ tripId, expenses, onUpdate }) => {
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpense, setNewExpense] = useState<TripExpense>({
    category: "travel",
    amount: 0,
    description: "",
  });

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const updatedExpenses = [...expenses, newExpense];
      const tripRef = doc(db, "trips", tripId);
      await updateDoc(tripRef, {
        expenses: updatedExpenses,
      });

      onUpdate(updatedExpenses);
      setShowAddExpense(false);
      setNewExpense({
        category: "travel",
        amount: 0,
        description: "",
      });

      toast.success("Expense added successfully!");
    } catch (error) {
      console.error("Error adding expense:", error);
      toast.error("Failed to add expense");
    }
  };

  const getTotalByCategory = (category: string) => {
    return expenses
      .filter((expense) => expense.category === category)
      .reduce((total, expense) => total + expense.amount, 0);
  };

  const getTotal = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
  };

  return (
    <div className="space-y-6 bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 p-6 rounded-2xl shadow-inner">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bebas text-amber-900 drop-shadow-sm">Expenses</h3>
        <button
          onClick={() => setShowAddExpense(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-2 rounded-xl font-poppins hover:scale-105 transition-transform shadow-md"
        >
          Add Expense
        </button>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {EXPENSE_CATEGORIES.map((category) => (
          <div
            key={category.value}
            className="bg-white/80 backdrop-blur-md border border-amber-200 p-4 rounded-xl shadow-sm hover:shadow-lg transition-all"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-poppins text-sm text-amber-900">{category.label}</p>
                <p className="text-xs text-amber-700/80">{category.description}</p>
              </div>
            </div>
            <p className="font-bebas text-2xl text-orange-700">
              ${getTotalByCategory(category.value)}
            </p>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-4 rounded-xl shadow-md">
        <div className="flex justify-between items-center">
          <p className="font-poppins">Total Expenses</p>
          <p className="font-bebas text-3xl">${getTotal()}</p>
        </div>
      </div>

      {/* Expense History */}
      {expenses.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-bebas text-lg text-amber-900">Expense History</h4>
          {expenses.map((expense, index) => (
            <div
              key={index}
              className="bg-white/80 backdrop-blur-md border border-amber-200 p-4 rounded-xl shadow-sm hover:shadow-lg transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-poppins text-sm text-amber-900">
                    {EXPENSE_CATEGORIES.find((cat) => cat.value === expense.category)?.label}
                  </p>
                  <p className="text-sm text-amber-700/80">{expense.description}</p>
                </div>
                <p className="font-bebas text-xl text-orange-700">${expense.amount}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Expense Modal */}
      {showAddExpense && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-amber-900/50 flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-gradient-to-br from-amber-50 to-orange-100 border border-amber-200 rounded-xl p-6 w-full max-w-md shadow-2xl"
          >
            <h3 className="text-2xl font-bebas text-amber-900 mb-4">Add Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-poppins text-amber-800 mb-1">
                  Category
                </label>
                <select
                  value={newExpense.category}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      category: e.target.value as TripExpense["category"],
                    }))
                  }
                  className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white/80"
                  required
                >
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-poppins text-amber-800 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      amount: Number(e.target.value),
                    }))
                  }
                  className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white/80"
                  required
                  min="0"
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-poppins text-amber-800 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white/80"
                  required
                />
              </div>

              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="px-4 py-2 border border-amber-300 rounded-lg font-poppins text-amber-800 hover:bg-amber-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-poppins hover:scale-105 transition-transform shadow-md"
                >
                  Add Expense
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default TripExpenses;
