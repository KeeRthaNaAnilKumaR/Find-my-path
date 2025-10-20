import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { motion } from "framer-motion";
import type { LatLngExpression } from "leaflet";

// Fix for Leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface Destination {
  name: string;
  description: string;
  image: string;
  category: string;
  rating: number;
}

const DestinationDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [destination, setDestination] = useState<Destination | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<[number, number] | null>(null);

  useEffect(() => {
    const fetchDestinationData = async () => {
      if (!id) {
        setError("Destination ID is missing");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Try both cache keys
        const cacheKeys = ['destination_cache', 'search_results_cache'];
        let foundDestination: Destination | null = null;
        
        for (const cacheKey of cacheKeys) {
          const cachedData = localStorage.getItem(cacheKey);
          if (cachedData) {
            const { destinations } = JSON.parse(cachedData);
            const decodedId = decodeURIComponent(id);
            const found = destinations.find(
              (d: Destination) => d.name === decodedId
            );
            
            if (found) {
              foundDestination = found;
              break;
            }
          }
        }

        if (foundDestination) {
          setDestination(foundDestination);

          try {
            const PEXELS_API_KEY =
              "UpouhF0NnoZg1CnJobD0XLTDqenCLPVLSVo8TjLyPzsbZPIyDCP5ELeY";
            const response = await fetch(
              `https://api.pexels.com/v1/search?query=${encodeURIComponent(
                foundDestination.name
              )}&per_page=5`,
              {
                headers: {
                  Authorization: PEXELS_API_KEY,
                },
              }
            );

            if (response.ok) {
              const data = await response.json();
              const pexelsImages = data.photos.map(
                (photo: any) => photo.src.large
              );
              const allImages = foundDestination.image
                ? [foundDestination.image, ...pexelsImages]
                : pexelsImages;

              setImages(allImages);
            } else {
              setImages(foundDestination.image ? [foundDestination.image] : []);
            }
          } catch (imgError) {
            console.error("Error fetching Pexels images:", imgError);
            setImages(foundDestination.image ? [foundDestination.image] : []);
          }

          await fetchCoordinates(foundDestination.name);
        } else {
          setError("Destination not found");
        }
      } catch (err) {
        console.error("Error fetching destination data:", err);
        setError("Failed to load destination data");
      } finally {
        setLoading(false);
      }
    };

    fetchDestinationData();
  }, [id]);

  const fetchCoordinates = async (destinationName: string) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          destinationName
        )}&limit=1`
      );
      if (!response.ok) throw new Error("Failed to fetch location data");
      const data = await response.json();
      if (data && data.length > 0) {
        setCoordinates([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
      } else {
        setError("Location not found");
      }
    } catch (err) {
      console.error("Error fetching coordinates:", err);
      setError("Failed to fetch location data");
    }
  };

  const openInGoogleMaps = () => {
    if (coordinates) {
      const [lat, lng] = coordinates;
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
        "_blank"
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-amber-500"></div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50 flex flex-col items-center justify-center p-4">
        <div className="bg-amber-100 border border-amber-300 text-amber-800 px-4 py-3 rounded-lg mb-6 font-poppins max-w-md shadow-md">
          <p>{error || "Destination not found"}</p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-2 rounded-lg font-poppins shadow-md hover:shadow-lg transition-all"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center mb-4">
            <button
              onClick={() => navigate(-1)}
              className="mr-4 text-amber-800 hover:text-orange-700"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </button>
            <h1 className="text-4xl font-bebas text-amber-900">
              {destination.name}
            </h1>
          </div>

          <div className="flex items-center mb-2">
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-poppins mr-3 shadow-sm">
              {destination.category}
            </span>
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-yellow-400"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="ml-1 font-poppins text-amber-900">
                {destination.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Section: Images + About */}
          <div className="lg:col-span-2">
            {images.length > 0 ? (
              <div className="bg-white rounded-xl overflow-hidden shadow-md">
                <Swiper
                  modules={[Navigation, Pagination, Autoplay]}
                  spaceBetween={0}
                  slidesPerView={1}
                  navigation
                  pagination={{ clickable: true }}
                  autoplay={{ delay: 5000, disableOnInteraction: false }}
                  className="h-96"
                >
                  {images.map((image, index) => (
                    <SwiperSlide key={index}>
                      <img
                        src={image}
                        alt={`${destination.name} - Image ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            ) : (
              <div className="bg-amber-100 rounded-lg h-96 flex items-center justify-center">
                <p className="text-amber-700 font-poppins">
                  No images available
                </p>
              </div>
            )}

            <div className="mt-8">
              <h2 className="text-2xl font-bebas text-amber-900 mb-4">
                About
              </h2>
              <p className="font-poppins text-stone-700 leading-relaxed">
                {destination.description}
              </p>
            </div>
          </div>

          {/* Right Section: Map */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4">
              <h2 className="text-2xl font-bebas text-amber-900 mb-4">
                Location
              </h2>

              {coordinates ? (
                <>
                  <div className="h-64 mb-4 rounded-lg overflow-hidden border border-amber-100">
                    <MapContainer
                      center={coordinates as LatLngExpression}
                      zoom={13}
                      style={{ height: "100%", width: "100%" }}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={coordinates}>
                        <Popup>{destination.name}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>

                  <button
                    onClick={openInGoogleMaps}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-2 rounded-lg font-poppins hover:shadow-lg transition-all flex items-center justify-center"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Open in Google Maps
                  </button>
                </>
              ) : (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-amber-500"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DestinationDetails;