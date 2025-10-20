import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGeolocation } from '../../Utils/Geolocation';
import { GeminiDestination } from '../../Utils/Gemini';
import DestinationCard from './DestinationCard';
import { motion } from 'framer-motion';
import { MapPin, Search, AlertCircle, Navigation } from 'lucide-react';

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
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isGlobalSearch, setIsGlobalSearch] = useState<boolean>(false);
  const [globalSearchLocation, setGlobalSearchLocation] = useState<string>('');

  useEffect(() => {
    const fetchDestinations = async () => {
      if (locationLoading) return;

      if (location.error) {
        setError(location.error);
        setLoading(false);
        return;
      }

      if (!location.city && !location.country) {
        setError('Location information not available');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const locationString = `${location.city}, ${location.country}`;

        // Check cache first
        const cachedData = getCachedDestinations(locationString);
        if (cachedData) {
          console.log('Using cached data');
          setDestinations(cachedData);
          setLoading(false);
          return;
        }

        // Fetch from Gemini API
        console.log('Fetching new destinations from Gemini API');
        const results = await GeminiDestination(locationString);
        if (results && results.length > 0) {
          setDestinations(results);
          cacheDestinations(results, locationString);
        } else {
          setError('No destinations found for your location');
        }
      } catch (err) {
        setError('Failed to fetch destinations');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [location, locationLoading]);

  // Get cached destinations
  const getCachedDestinations = (locationString: string): Destination[] | null => {
    try {
      const cachedDataString = localStorage.getItem(CACHE_KEY);
      if (!cachedDataString) return null;

      const cachedData: CachedData = JSON.parse(cachedDataString);
      const now = new Date().getTime();

      if (now - cachedData.timestamp > CACHE_EXPIRY || cachedData.location !== locationString) {
        console.log('Cache expired or location changed');
        return null;
      }

      return cachedData.destinations;
    } catch (error) {
      console.error('Error reading from cache:', error);
      return null;
    }
  };

  // Save to cache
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

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    const localMatches = destinations.filter(
      (destination) =>
        destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (localMatches.length > 0) {
      setIsGlobalSearch(false);
    } else {
      setIsGlobalSearch(true);
      setGlobalSearchLocation(searchTerm);
      navigate('/search-results', {
        state: {
          searchTerm: searchTerm,
          location: searchTerm,
        },
      });
    }
  };

  const filteredDestinations = destinations.filter((destination) => {
    const matchesCategory = !selectedCategory || destination.category === selectedCategory;
    const matchesSearch =
      !searchTerm ||
      destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      destination.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = Array.from(new Set(destinations.map((d) => d.category)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-stone-50">
      <div className="relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-amber-200/30 to-orange-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-orange-200/20 to-amber-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-3 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl shadow-lg">
                <Navigation className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-stone-700 bg-clip-text text-transparent">
                Discover Destinations
              </h1>
            </div>
            {location.city && location.country ? (
              <div className="flex items-center gap-2 text-stone-600">
                <MapPin className="w-5 h-5 text-orange-500" />
                <p className="text-xl">
                  Tourist spots near{' '}
                  <span className="font-semibold text-stone-800">
                    {location.city}, {location.country}
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-xl text-stone-600">Loading your location...</p>
            )}
          </motion.div>

          {error && (
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-3xl px-6 py-4 mb-6 shadow-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium">{error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-3 px-5 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}

          {!error && (
            <>
              {/* Search Bar */}
              <form onSubmit={handleSearch} className="mb-8">
                <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-xl p-2 border border-amber-100">
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1 flex items-center gap-3 px-4">
                      <Search className="w-5 h-5 text-stone-400" />
                      <input
                        type="text"
                        placeholder="Search destinations or enter a location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full py-3 bg-transparent focus:outline-none text-stone-800 placeholder-stone-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-8 py-3 bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 text-white rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
                    >
                      Search
                    </button>
                  </div>
                </div>
              </form>

              {/* Category Filter */}
              <div className="mb-6 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-4 py-2 rounded-lg ${
                    selectedCategory === null
                      ? 'bg-amber-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg ${
                      selectedCategory === category
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Results */}
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-600"></div>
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
                  <p className="text-xl text-stone-700">
                    No destinations found matching your criteria
                  </p>
                  {searchTerm && (
                    <button
                      onClick={() =>
                        navigate('/search-results', {
                          state: { searchTerm: searchTerm, location: searchTerm },
                        })
                      }
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                    >
                      Search for destinations in "{searchTerm}"
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;