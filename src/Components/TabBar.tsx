//import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, MapPin, Calendar, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const TabBar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { label: 'Home', icon: Home, path: '/dashboard' },
    { label: 'Trips', icon: MapPin, path: '/planned-trips' },
    { label: 'Bookings', icon: Calendar, path: '/bookings' },
    { label: 'Profile', icon: User, path: '/profile' },
  ];

  // Detect the active tab based on the current route
  const activeTab = tabs.findIndex(tab => location.pathname.startsWith(tab.path));

  return (
    <div className="h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-t-2 border-amber-200 shadow-2xl"
        style={{ boxShadow: '0 -12px 32px rgba(217, 119, 6, 0.15)' }}
      >
        <div className="max-w-screen-xl mx-auto px-4">
          <div className="flex justify-between items-center h-20">
            {tabs.map((tab, index) => {
              const isActive = index === activeTab;
              const Icon = tab.icon;

              return (
                <motion.button
                  key={index}
                  onClick={() => navigate(tab.path)}
                  className="flex flex-col items-center justify-center flex-1 h-full relative group transition-all duration-300 cursor-pointer outline-none"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div
                    animate={{
                      scale: isActive ? 1.15 : 1,
                      color: isActive ? '#ea580c' : '#b45309',
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="mb-2 group-hover:scale-110 transition-transform duration-300"
                  >
                    <Icon size={24} strokeWidth={1.5} />
                  </motion.div>

                  <motion.span
                    animate={{
                      color: isActive ? '#92400e' : '#a16207',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: isActive ? '0.875rem' : '0.75rem',
                    }}
                    className="transition-all duration-300"
                  >
                    {tab.label}
                  </motion.span>

                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 1 }}
                      exit={{ scaleX: 0, opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                      className="absolute bottom-1 w-14 h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-full shadow-lg shadow-orange-300"
                      style={{ originX: 0.5 }}
                    />
                  )}

                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 0 : 0.25 }}
                    className="absolute bottom-1 w-14 h-0.5 bg-gradient-to-r from-orange-300 to-amber-300 rounded-full"
                  />
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TabBar;
