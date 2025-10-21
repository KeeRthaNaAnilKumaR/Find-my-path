import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGeolocation } from "../../../Utils/Geolocation";
import { GeminiDestination } from '../../../Utils/Gemini';
import DestinationCard from './DestinationCard';
import { motion } from 'framer-motion';
import { Outlet } from "react-router-dom";
// ADD THESE IMPORTS
import { useAuth } from '../../../Auth/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../../Utils/firebase';
import { LogOut, Settings, Compass } from 'lucide-react';

interface Destination {
  name: string;
  description: string;
  image: string;
  category: string;
  rating: number;
}

interface CachedData {
  destinations: Destination[];
  timestamp: number;
  location: string;
}

const CACHE_KEY = 'destination_cache';
const CACHE_EXPIRY = 60 * 60 * 1000; // 1 hour

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { location, loading: locationLoading } = useGeolocation();
  // ADD AUTH HOOK
  const { user, isAdmin } = useAuth();

  // ADD NAVIGATION FUNCTIONS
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

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isGlobalSearch, setIsGlobalSearch] = useState<boolean>(false);
  const [globalSearchLocation, setGlobalSearchLocation] = useState<string>('');

  // Debug logging
  useEffect(() => {
    console.log('Dashboard mounted');
    console.log('Location data:', location);
    console.log('Location loading:', locationLoading);
  }, []);

  useEffect(() => {
    const fetchDestinations = async () => {
      console.log('fetchDestinations called');
      console.log('locationLoading:', locationLoading);
      console.log('location:', location);

      if (locationLoading) {
        console.log('Location still loading, waiting...');
        return;
      }

      if (location.error) {
        console.error('Location error:', location.error);
        setError(location.error);
        setLoading(false);
        return;
      }

      if (!location.city && !location.country) {
        console.error('No location information available');
        setError('Location information not available');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const locationString = `${location.city}, ${location.country}`;
        console.log('Location string:', locationString);

        const cachedData = getCachedDestinations(locationString);
        console.log('Cached data found:', !!cachedData);

        if (cachedData) {
          console.log('Using cached destinations:', cachedData.length);
          setDestinations(cachedData);
          setLoading(false);
          return;
        }

        console.log('Calling GeminiDestination API...');
        const results = await GeminiDestination(locationString);
        console.log('API results:', results);

        if (results && results.length > 0) {
          console.log(`Found ${results.length} destinations`);
          setDestinations(results);
          cacheDestinations(results, locationString);
        } else {
          console.warn('No destinations found in API response');
          setError('No destinations found for your location');
        }
      } catch (err) {
        console.error('Error in fetchDestinations:', err);
        setError('Failed to fetch destinations');
      } finally {
        setLoading(false);
        console.log('Loading completed');
      }
    };

    fetchDestinations();
  }, [location, locationLoading]);

  const getCachedDestinations = (locationString: string): Destination[] | null => {
    try {
      const cachedDataString = localStorage.getItem(CACHE_KEY);
      if (!cachedDataString) {
        console.log('No cache found in localStorage');
        return null;
      }

      const cachedData: CachedData = JSON.parse(cachedDataString);
      const now = new Date().getTime();

      if (now - cachedData.timestamp > CACHE_EXPIRY) {
        console.log('Cache expired');
        return null;
      }

      if (cachedData.location !== locationString) {
        console.log('Cache location mismatch');
        return null;
      }

      console.log('Using valid cache');
      return cachedData.destinations;
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  };

  const cacheDestinations = (destinations: Destination[], locationString: string): void => {
    try {
      const cacheData: CachedData = {
        destinations,
        timestamp: new Date().getTime(),
        location: locationString,
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
      console.log('Destinations cached successfully');
    } catch (error) {
      console.error('Error caching destinations:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    const localMatches = destinations.filter(destination => 
      destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (localMatches.length === 0) {
      setIsGlobalSearch(true);
      setGlobalSearchLocation(searchTerm);
      navigate('/search-results', { state: { searchTerm, location: searchTerm } });
    } else {
      setIsGlobalSearch(false);
    }
  };

  const filteredDestinations = destinations.filter(destination => {
    const matchesCategory = !selectedCategory || destination.category === selectedCategory;
    const matchesSearch = !searchTerm || 
      destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = Array.from(new Set(destinations.map(d => d.category)));
  console.log('Categories:', categories);
  console.log('Filtered destinations:', filteredDestinations.length);
  console.log('Loading state:', loading);
  console.log('Error state:', error);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100">
      {/* ADD NAVIGATION HEADER */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-orange-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 p-2 rounded-xl">
                <Compass className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-amber-800">FindMyPath</h1>
                <p className="text-sm text-orange-600">
                  Welcome, {user?.displayName || user?.email?.split('@')[0] || 'Traveler'}!
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {isAdmin && (
                <button
                  onClick={handleAdminAccess}
                  className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                >
                  <Settings size={18} />
                  Admin
                </button>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="text-5xl font-bold text-amber-800 mb-2">Discover Destinations</h1>
          {location.city && location.country ? (
            <p className="text-xl text-orange-700">
              Tourist spots near <span className="font-semibold">{location.city}, {location.country}</span>
            </p>
          ) : (
            <p className="text-xl text-orange-700">Loading your location...</p>
          )}
        </motion.div>

        {error && (
          <div className="bg-orange-100 border border-orange-300 text-orange-800 px-4 py-3 rounded-lg mb-6 shadow-md">
            <p className="font-semibold">Error: {error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-semibold"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && (
          <>
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Search destinations or enter a location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-orange-300 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white/80 shadow-sm placeholder-orange-400"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg hover:scale-105 transition-transform"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Categories */}
            {categories.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    selectedCategory === null
                      ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white shadow-lg'
                      : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                  }`}
                >
                  All
                </button>
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg font-semibold ${
                      selectedCategory === category
                        ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white shadow-lg'
                        : 'bg-orange-100 text-orange-800 hover:bg-orange-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {/* Destinations */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
                <p className="ml-4 text-orange-700">Loading destinations...</p>
              </div>
            ) : filteredDestinations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDestinations.map((destination, index) => (
                  <DestinationCard
                    key={`${destination.name}-${index}`}
                    destination={destination}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-xl text-orange-700 font-semibold">No destinations found</p>
                <p className="text-orange-600 mt-2">Try searching for a different location or check your connection</p>
                {searchTerm && (
                  <button
                    onClick={() => navigate('/search-results', { state: { searchTerm, location: searchTerm } })}
                    className="mt-4 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg hover:scale-105 transition-transform"
                  >
                    Search for destinations in "{searchTerm}"
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <Outlet />
    </div>
  );
};

export default Dashboard;