import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Login from "./Pages/Login";
import Landing from "./Pages/Landing";
import { Toaster } from "react-hot-toast";
import Signup from "./Pages/Signup/Signup";
import Dashboard from "./Pages/Dashboard/Dashboard";
import SearchResults from "./Pages/Dashboard/SearchResults";
import DestinationDetails from "./Pages/Dashboard/DestinationDetails";
import PlannedTrips from "./Pages/PlannedTrips";
import Profile from "./Pages/Profile";
import Bookings from "./Pages/Bookings";
import Signout from "./Pages/Signout";
import TabBar from "./Components/TabBar";
import AuthProvider from "./contexts/AuthContext";
import { AnimatePresence, motion } from "framer-motion";

const AppContent = () => {
  const location = useLocation();
  const path = location.pathname;

  const excludedPaths = ["/login", "/signup", "/"];
  const mainAppPaths = ["/dashboard", "/planned-trips", "/profile", "/bookings"];
  const showTabBar = mainAppPaths.includes(path) && !excludedPaths.includes(path);

  return (
    <>
      {/* Animate route transitions for smoothness */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          <Routes location={location}>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signout" element={<Signout />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/search-results" element={<SearchResults />} />
            <Route path="/destination/:id" element={<DestinationDetails />} />
            <Route path="/planned-trips" element={<PlannedTrips />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/bookings" element={<Bookings />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

      {/* Tab bar always ready (no reload lag) */}
      {showTabBar && <TabBar />}

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: "#ffffff",
            color: "#000000",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            padding: "12px 24px",
            fontFamily: "Poppins, sans-serif",
            fontSize: "14px",
            fontWeight: "400",
          },
          iconTheme: {
            primary: "#000",
            secondary: "#ffffff",
          },
        }}
      />
    </>
  );
};

const App = () => (
  <Router>
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  </Router>
);

export default App;
  