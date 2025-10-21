import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../Auth/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../../Utils/firebase';
import { useNavigate } from 'react-router-dom';
import { LogOut, ArrowLeft, Users, BarChart3, MessageSquare, Settings, UserPlus } from 'lucide-react';
import AdminManagement from './AdminManagement'; // ADD THIS IMPORT

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'management'>('overview');

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-amber-800 drop-shadow-md"
          >
            Admin Dashboard
          </motion.h1>
          <p className="text-gray-700 mt-2">Welcome, Admin {user?.email}</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={handleBackToDashboard}
            className="bg-white text-amber-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-100 transition-colors border border-amber-300"
          >
            <ArrowLeft size={20} />
            User Dashboard
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-600 transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex mb-8 bg-white rounded-2xl p-1 shadow-lg">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <BarChart3 size={20} />
          Overview
        </button>
        <button
          onClick={() => setActiveTab('management')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
            activeTab === 'management'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <UserPlus size={20} />
          User Management
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {[
            { icon: Users, title: "User Management", description: "Manage user accounts and permissions" },
            { icon: BarChart3, title: "Trip Analytics", description: "View travel statistics and insights" },
            { icon: MessageSquare, title: "Feedback Reports", description: "Monitor user feedback and reviews" },
          ].map((item, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05 }}
              className="p-6 bg-white/80 rounded-2xl shadow-lg border border-white/30 backdrop-blur-md"
            >
              <item.icon className="text-amber-600 mb-4" size={32} />
              <h2 className="text-2xl font-semibold mb-2 text-gray-800">{item.title}</h2>
              <p className="text-gray-700">{item.description}</p>
            </motion.div>
          ))}
        </motion.div>
      )}

      {activeTab === 'management' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AdminManagement currentUserId={user?.uid || ''} />
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;