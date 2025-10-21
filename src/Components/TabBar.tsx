import React from "react";
import { motion } from "framer-motion";
import { Home, Calendar, User, Briefcase } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const TabBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  

  const tabs = [
    { name: "Home", icon: Home, path: "/dashboard" },
    { name: "Bookings", icon: Briefcase, path: "/bookings" },
    { name: "Trips", icon: Calendar, path: "/planned-trips" },
    { name: "Profile", icon: User, path: "/profile" },
  ];

  const activePath = location.pathname;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-amber-100 via-orange-100 to-stone-100 
                 border-t border-amber-300 shadow-xl py-2 z-50 flex justify-around"
      style={{ boxShadow: "0 -8px 20px rgba(217, 119, 6, 0.15)" }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activePath === tab.path || 
                        (tab.path === "/dashboard" && activePath.startsWith("/dashboard"));

        return (
          <motion.button
            key={tab.name}
            onClick={() => navigate(tab.path)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`flex flex-col items-center text-sm transition-colors ${
              isActive ? "text-amber-700 font-semibold" : "text-gray-600"
            }`}
          >
            <motion.div
              animate={{
                scale: isActive ? 1.2 : 1,
                color: isActive ? "#b45309" : "#78716c",
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <Icon size={22} strokeWidth={1.5} />
            </motion.div>

            <motion.span
              animate={{
                color: isActive ? "#92400e" : "#78716c",
                fontWeight: isActive ? 600 : 400,
                fontSize: isActive ? "0.85rem" : "0.75rem",
              }}
              className="mt-1"
            >
              {tab.name}
            </motion.span>

            {isActive && (
              <motion.div
                layoutId="activeTabUnderline"
                className="w-10 h-1 mt-1 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-full"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
          </motion.button>
        );
      })}
    </motion.div>
  );
};

export default TabBar;