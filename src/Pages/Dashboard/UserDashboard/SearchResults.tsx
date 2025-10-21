import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GeminiDestination } from '../../../Utils/Gemini';
import DestinationCard from './DestinationCard';
import { motion } from 'framer-motion';

// CORRECT IMPORT PATH for AuthContext in Auth folder:
import { useAuth } from '../../../Auth/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from "../../../Utils/firebase";
import { LogOut, Settings, Compass } from 'lucide-react';

interface Destination {
  name: string;
  description: string;
  image: string;
  category: string;
  rating: number;
}

interface LocationState {
  searchTerm: string;
  location: string;
}

interface CachedData {
  destinations: Destination[];
  timestamp: number;
  location: string;
}

const CACHE_KEY = 'search_results_cache';

const SearchResults: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { location: searchLocation } = location.state as LocationState;
  const { user, isAdmin } = useAuth();

  // Navigation functions
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleAdminAccess = () => {
    navigate('/admin');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filteredSearchTerm, setFilteredSearchTerm] = useState<string>('');

  useEffect(() => {
    const fetchDestinations = async () => {
      if (!searchLocation) {
        setError('No location provided for search');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const results = await GeminiDestination(searchLocation);

        if (results && results.length > 0) {
          setDestinations(results);
          cacheSearchResults(results, searchLocation);
        } else {
          setError(`No destinations found for "${searchLocation}"`);
        }
      } catch (err) {
        setError('Failed to fetch destinations');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [searchLocation]);

  const cacheSearchResults = (destinations: Destination[], locationString: string): void => {
    try {
      const cacheData: CachedData = {
        destinations,
        timestamp: new Date().getTime(),
        location: locationString,
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
      console.log('Search results cached successfully');
    } catch (error) {
      console.error('Error caching search results:', error);
    }
  };

  const filteredDestinations = destinations.filter(destination => {
    const matchesCategory = !selectedCategory || destination.category === selectedCategory;
    const matchesSearch = !filteredSearchTerm ||
      destination.name.toLowerCase().includes(filteredSearchTerm.toLowerCase()) ||
      destination.description.toLowerCase().includes(filteredSearchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const categories = Array.from(new Set(destinations.map(d => d.category)));

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-amber-100 to-orange-50 font-poppins">
      {/* Navigation Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <button
                onClick={handleBackToDashboard}
                className="flex items-center gap-2 text-amber-800 hover:text-orange-700 font-semibold"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Dashboard
              </button>
              <div className="flex items-center gap-2">
                <Compass className="text-amber-600" size={20} />
                <span className="text-sm text-orange-600">
                  {user?.displayName || user?.email?.split('@')[0] || 'Traveler'}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  onClick={handleAdminAccess}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors text-sm"
                >
                  <Settings size={16} />
                  Admin
                </button>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg font-semibold transition-colors text-sm"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bebas text-amber-900 tracking-wide">Search Results</h1>
          <p className="text-xl text-amber-800 mt-2">
            Tourist spots in <span className="font-semibold text-orange-700">{searchLocation}</span>
          </p>
        </motion.div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6">
            <p>{error}</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-3 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Back to Dashboard
            </button>
          </div>
        )}

        {/* Main Search and Filter */}
        {!error && (
          <>
            <div className="mb-10 flex flex-col md:flex-row gap-4 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 p-5 rounded-2xl shadow-lg">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="🔍 Search or filter destinations..."
                  value={filteredSearchTerm}
                  onChange={(e) => setFilteredSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-gray-800 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-700 shadow-inner"
                  style={{
                    background: "rgba(255,255,255,0.85)",
                    backdropFilter: "blur(4px)",
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    selectedCategory === null
                      ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md scale-105"
                      : "bg-white text-amber-800 hover:bg-amber-200"
                  }`}
                >
                  All
                </button>

                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                      selectedCategory === category
                        ? "bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-md scale-105"
                        : "bg-white text-amber-800 hover:bg-amber-200"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Loading / Results */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-700"></div>
              </div>
            ) : filteredDestinations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredDestinations.map((destination, index) => (
                  <motion.div
                    key={`${destination.name}-${index}`}
                    whileHover={{ scale: 1.03 }}
                    className="bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
                  >
                    <img
                      src={destination.image}
                      alt={destination.name}
                      className="w-full h-48 object-cover rounded-xl mb-3"
                    />
                    <h3 className="text-lg font-semibold text-amber-900">{destination.name}</h3>
                    <p className="text-sm text-gray-700">{destination.description}</p>
                    <p className="mt-2 text-amber-700 font-medium">⭐ {destination.rating}/5</p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-xl text-gray-700">No destinations found matching your criteria 🌿</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchResults;