import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getDestinationImage } from "../../../Utils/ImageService";
import { useNavigate } from "react-router-dom";

interface Destination {
  name: string;
  description: string;
  image: string;  
  category: string;
  rating: number;
}

interface DestinationCardProps {
  destination: Destination;
  index: number;
}

const DestinationCard: React.FC<DestinationCardProps> = ({ destination, index }) => {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const url = await getDestinationImage(destination.name);
        setImageUrl(url);
      } catch (error) {
        console.error("Error fetching image:", error);
        setImageUrl(destination.image);
      } finally {
        setLoading(false);
      }
    };

    fetchImage();
  }, [destination.name, destination.image]);

  const handleClick = () => {
    navigate(`/destination/${encodeURIComponent(destination.name)}`);
  };

  console.log("Loaded image for:", destination.name, "=>", imageUrl);
  
  return (
    <motion.div
      className="bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100 rounded-2xl shadow-lg hover:shadow-xl overflow-hidden cursor-pointer border border-amber-100"
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleClick}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
    >
      {/* Image */}
      <div className="relative h-52 w-full overflow-hidden">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-amber-100">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <motion.img
            src={imageUrl}
            alt={destination.name}
            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-amber-900/40 via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="p-4 font-poppins text-stone-700">
        <h3 className="text-xl font-semibold font-bebas text-amber-800 mb-2">
          {destination.name}
        </h3>
        <p className="text-sm text-stone-600 mb-3 line-clamp-2">
          {destination.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="px-3 py-1 text-xs rounded-full bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md">
            {destination.category}
          </span>

          <div className="flex items-center">
            <svg
              className="w-4 h-4 text-amber-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <span className="ml-1 text-sm text-stone-700 font-medium">
              {destination.rating}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DestinationCard;