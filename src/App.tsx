import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from "react-router-dom";
import Landing from "./Pages/Landing";
import Login from "./Auth/Login";
import Signup from "./Auth/Signup";
import Signout from "./Auth/SignOut";
import Dashboard from "./Pages/Dashboard/UserDashboard/Dashboard";
import SearchResults from "./Pages/Dashboard/UserDashboard/SearchResults";
import DestinationDetails from "./Pages/Dashboard/UserDashboard/DestinationDetails";
import PlannedTrips from "./Pages/PlannedTrips";
import Profile from "./Pages/Profile";
import Bookings from "./Pages/Bookings";
import AdminDashboard from "./Pages/Dashboard/Admin/AdminDasboard"; // ADD THIS IMPORT
import TabBar from "./Components/TabBar";
import AuthProvider from "./Auth/AuthContext";
import ProtectedRoute from "./Components/ProtectedRoute"; // ADD THIS IMPORT
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";

const AppContent = () => {
  const location = useLocation();
  const path = location.pathname;

  // TabBar logic
  const mainAppPaths = ["/dashboard", "/planned-trips", "/profile", "/bookings"];
  const showTabBar = mainAppPaths.some(p => path.startsWith(p));

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          <Routes location={location}>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/signout" element={<Signout />} />
            
            {/* Protected User Routes */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/search-results" 
              element={
                <ProtectedRoute>
                  <SearchResults />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/destination/:id" 
              element={
                <ProtectedRoute>
                  <DestinationDetails />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/planned-trips" 
              element={
                <ProtectedRoute>
                  <PlannedTrips />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/bookings" 
              element={
                <ProtectedRoute>
                  <Bookings />
                </ProtectedRoute>
              } 
            />
            
            {/* Protected Admin Route */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </motion.div>
      </AnimatePresence>

      {/* App.tsx controls TabBar */}
      {showTabBar && <TabBar />}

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