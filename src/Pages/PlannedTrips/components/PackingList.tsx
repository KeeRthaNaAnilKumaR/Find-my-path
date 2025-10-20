import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface PackingItem {
  id: string;
  name: string;
  category:
    | 'essentials'
    | 'clothing'
    | 'toiletries'
    | 'electronics'
    | 'documents'
    | 'other';
  quantity: number;
  packed: boolean;
  notes?: string;
}

interface PackingListProps {
  items: PackingItem[];
  onUpdate: (items: PackingItem[]) => void;
}

const CATEGORIES = [
  { value: 'essentials', label: 'Essentials 🎯' },
  { value: 'clothing', label: 'Clothing 👕' },
  { value: 'toiletries', label: 'Toiletries 🧴' },
  { value: 'electronics', label: 'Electronics 📱' },
  { value: 'documents', label: 'Documents 📄' },
  { value: 'other', label: 'Other 📦' },
];

const PackingList: React.FC<PackingListProps> = ({ items, onUpdate }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState<Omit<PackingItem, 'id' | 'packed'>>({
    name: '',
    category: 'essentials',
    quantity: 1,
    notes: '',
  });

  const handleAdd = () => {
    const item: PackingItem = {
      ...newItem,
      id: Date.now().toString(),
      packed: false,
    };
    onUpdate([...items, item]);
    setShowAddForm(false);
    setNewItem({ name: '', category: 'essentials', quantity: 1, notes: '' });
  };

  const handleDelete = (id: string) => {
    onUpdate(items.filter((item) => item.id !== id));
  };

  const handleTogglePacked = (id: string) => {
    onUpdate(
      items.map((item) =>
        item.id === id ? { ...item, packed: !item.packed } : item
      )
    );
  };

  const getProgress = () => {
    if (items.length === 0) return 0;
    return Math.round(
      (items.filter((item) => item.packed).length / items.length) * 100
    );
  };

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<PackingItem['category'], PackingItem[]>);

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-100 to-orange-50 rounded-2xl p-8 shadow-xl space-y-6 font-poppins transition-all duration-500 border border-amber-200">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bebas text-amber-900 tracking-wide">
          🎒 Packing List
        </h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg font-poppins shadow-md hover:shadow-lg hover:scale-105 transition-all text-sm"
        >
          + Add Item
        </button>
      </div>

      {/* Progress */}
      {items.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-inner border border-amber-100">
          <div className="flex justify-between items-center mb-2">
            <p className="font-medium text-amber-900">Progress</p>
            <p className="font-bebas text-amber-700">{getProgress()}%</p>
          </div>
          <div className="w-full bg-amber-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-full h-3 transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>
      )}

      {/* Items by category */}
      <div className="space-y-6">
        {CATEGORIES.map((category) => {
          const categoryItems =
            groupedItems[category.value as PackingItem['category']] || [];
          if (categoryItems.length === 0) return null;

          return (
            <div key={category.value}>
              <h3 className="font-bebas text-xl text-amber-800 mb-3 tracking-wide border-b border-amber-200 pb-1">
                {category.label}
              </h3>
              <div className="space-y-3">
                {categoryItems.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border ${
                      item.packed
                        ? 'bg-gradient-to-r from-amber-100 to-orange-50 border-amber-200'
                        : 'bg-white/90 border-amber-100'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={item.packed}
                          onChange={() => handleTogglePacked(item.id)}
                          className="mt-1 accent-amber-600 w-4 h-4"
                        />
                        <div>
                          <p
                            className={`font-medium transition-colors ${
                              item.packed
                                ? 'line-through text-amber-400'
                                : 'text-amber-900'
                            }`}
                          >
                            {item.name}
                            {item.quantity > 1 && ` (${item.quantity})`}
                          </p>
                          {item.notes && (
                            <p className="text-sm text-amber-700 mt-1">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Form Modal */}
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
            <h3 className="text-2xl font-bebas text-amber-900 mb-4">
              ✨ Add New Item
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-amber-800 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                  placeholder="e.g., Sunglasses 😎"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-amber-800 mb-1">
                  Category
                </label>
                <select
                  value={newItem.category}
                  onChange={(e) =>
                    setNewItem((prev) => ({
                      ...prev,
                      category: e.target.value as PackingItem['category'],
                    }))
                  }
                  className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                  required
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-amber-800 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  value={newItem.quantity}
                  onChange={(e) =>
                    setNewItem((prev) => ({
                      ...prev,
                      quantity: Number(e.target.value),
                    }))
                  }
                  className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-amber-800 mb-1">
                  Notes
                </label>
                <textarea
                  value={newItem.notes}
                  onChange={(e) =>
                    setNewItem((prev) => ({ ...prev, notes: e.target.value }))
                  }
                  className="w-full px-4 py-2 bg-white/90 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-inner"
                  rows={3}
                  placeholder="Add details if needed 📝"
                />
              </div>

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
    </div>
  );
};

export default PackingList;
