import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, MapPin, Calendar, User } from "lucide-react";

const tabs = [
  { name: "Dashboard", path: "/dashboard", icon: <Home size={24} /> },
  { name: "Planned Trips", path: "/planned-trips", icon: <MapPin size={24} /> },
  { name: "Bookings", path: "/bookings", icon: <Calendar size={24} /> },
  { name: "Profile", path: "/profile", icon: <User size={24} /> },
];

const TabBar: React.FC = () => {
  const location = useLocation();

  // Get index of active tab (startsWith for nested paths)
  const activeIndex = tabs.findIndex((tab) =>
    location.pathname.startsWith(tab.path)
  );

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
      <div className="max-w-screen-xl mx-auto">
        <div className="flex justify-around items-center h-16 relative">
          {tabs.map((tab, index) => {
            const isActive = index === activeIndex;

            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                end={false} // ensures nested routes are included
                className="flex flex-col items-center justify-center flex-1 h-full relative"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute -top-1 w-10 h-1 bg-orange-500 rounded-full"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                    <div
                      className={`flex flex-col items-center justify-center gap-1 ${
                        isActive ? "text-orange-600" : "text-gray-400"
                      }`}
                    >
                      {tab.icon}
                      <span className="text-xs font-medium">{tab.name}</span>
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TabBar;
