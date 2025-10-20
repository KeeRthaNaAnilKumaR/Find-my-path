// src/Pages/Landing/index.tsx
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Plane, MapPin, Compass, Camera } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="w-full max-w-3xl bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl flex flex-col lg:flex-row overflow-hidden border border-stone-200/50"
      >
        {/* Left Side - Gradient + Floating Icons */}
        <div className="lg:w-1/2 bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 text-white flex flex-col items-center justify-center p-10 relative">
          {/* Floating icons */}
          <motion.div
            className="absolute top-10 left-10 text-white/80"
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Plane size={40} />
          </motion.div>
          <motion.div
            className="absolute bottom-16 left-14 text-white/80"
            animate={{ x: [0, 15, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
          >
            <Compass size={36} />
          </motion.div>
          <motion.div
            className="absolute top-20 right-12 text-white/80"
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
          >
            <Camera size={36} />
          </motion.div>
          <motion.div
            className="absolute bottom-20 right-16 text-white/80"
            animate={{ x: [0, -15, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1.2 }}
          >
            <MapPin size={36} />
          </motion.div>
          <h2 className="text-3xl font-bold font-bebas mt-10 tracking-wide">
            Adventure Awaits
          </h2>
        </div>

        {/* Right Side - Text & Button */}
        <div className="lg:w-1/2 flex flex-col justify-center items-center text-center p-10 space-y-6">
          <h1 className="text-5xl sm:text-6xl font-bebas leading-tight bg-gradient-to-r from-amber-700 via-orange-600 to-stone-700 bg-clip-text text-transparent">
            Find My Path
          </h1>
          <p className="text-lg sm:text-xl font-poppins text-stone-600 max-w-md">
            Discover, organize, and relive your travel dreams — all in one
            place. Start your journey today.
          </p>
          <motion.button
            onClick={() => navigate("/login")}
            className="px-10 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-poppins font-semibold rounded-full shadow-lg cursor-pointer"
            whileHover={{
              scale: 1.08,
              boxShadow: "0px 8px 24px rgba(0, 0, 0, 0.4)",
            }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default Landing;
