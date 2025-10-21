import React, { useState, useEffect } from 'react';
import { makeUserAdmin, removeUserAdmin, checkUserIsAdmin } from '../../../Utils/adminutils';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

interface AdminManagementProps {
  currentUserId: string;
}

const AdminManagement: React.FC<AdminManagementProps> = ({ currentUserId }) => {
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [userIdToCheck, setUserIdToCheck] = useState('');
  const [isUserAdmin, setIsUserAdmin] = useState<boolean | null>(null);

  const handleMakeAdmin = async () => {
    if (!userEmail.trim()) {
      toast.error('Please enter an email address');
      return;
    }

    setLoading(true);
    try {
      // In a real app, you'd look up the user by email first
      // For demo, we'll use a mock user ID (you'll need to implement user lookup)
      const mockUserId = `user_${Date.now()}`;
      
      await makeUserAdmin(mockUserId, {
        email: userEmail,
        name: userName || 'Admin User'
      });
      
      toast.success(`Admin privileges granted to ${userEmail}`);
      setUserEmail('');
      setUserName('');
    } catch (error) {
      console.error('Error making user admin:', error);
      toast.error('Failed to grant admin privileges');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckAdmin = async () => {
    if (!userIdToCheck.trim()) {
      toast.error('Please enter a user ID');
      return;
    }

    setLoading(true);
    try {
      const isAdmin = await checkUserIsAdmin(userIdToCheck);
      setIsUserAdmin(isAdmin);
      toast.success(isAdmin ? 'User is an admin' : 'User is not an admin');
    } catch (error) {
      console.error('Error checking admin status:', error);
      toast.error('Failed to check admin status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/90 p-6 rounded-2xl shadow-lg"
      >
        <h3 className="text-xl font-semibold text-amber-800 mb-4">Grant Admin Privileges</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Email *
            </label>
            <input
              type="email"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              placeholder="Enter user email"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User Name (Optional)
            </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter user name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          
          <button
            onClick={handleMakeAdmin}
            disabled={loading || !userEmail}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Granting...' : 'Make Admin'}
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/90 p-6 rounded-2xl shadow-lg"
      >
        <h3 className="text-xl font-semibold text-amber-800 mb-4">Check Admin Status</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              User ID to Check
            </label>
            <input
              type="text"
              value={userIdToCheck}
              onChange={(e) => setUserIdToCheck(e.target.value)}
              placeholder="Enter user ID"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
            />
          </div>
          
          <button
            onClick={handleCheckAdmin}
            disabled={loading || !userIdToCheck}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Checking...' : 'Check Status'}
          </button>
          
          {isUserAdmin !== null && (
            <div className={`p-3 rounded-lg ${
              isUserAdmin ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
              User is {isUserAdmin ? 'an Admin' : 'not an Admin'}
            </div>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg"
      >
        <h4 className="font-semibold text-yellow-800 mb-2">Auto-Admin Emails</h4>
        <p className="text-yellow-700 text-sm">
          Emails containing "admin@", "administrator@", or "superadmin@" will automatically receive admin privileges on signup.
        </p>
      </motion.div>
    </div>
  );
};

export default AdminManagement;