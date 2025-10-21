import React, { useState } from "react";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  MapPin,
  Compass,
  Camera,
  Plane,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../Utils/firebase";
import { toast } from "react-hot-toast";

const FindMyPathAuth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ✅ Sign In / Sign Up with Email - UPDATED
  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    // Basic validation
    if (!formData.email || !formData.password) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (isSignUp && formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    // Password length check
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        toast.success(`Welcome to FindMyPath, ${formData.name || "Traveler"}!`);
      } else {
        await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        toast.success("Welcome back, traveler!");
      }

      navigate("/dashboard"); // ✅ Changed to lowercase
    } catch (error: any) {
      console.error("Auth error:", error);

      // Better error messages
      switch (error.code) {
        case 'auth/invalid-email':
          toast.error("Invalid email address");
          break;
        case 'auth/user-not-found':
          toast.error("No account found with this email");
          break;
        case 'auth/wrong-password':
          toast.error("Incorrect password");
          break;
        case 'auth/email-already-in-use':
          toast.error("An account with this email already exists");
          break;
        case 'auth/weak-password':
          toast.error("Password should be at least 6 characters");
          break;
        case 'auth/network-request-failed':
          toast.error("Network error. Please check your connection");
          break;
        default:
          toast.error(error.message || "Authentication failed");
      }
    } finally {
      setLoading(false);
    }
  };

  // ✅ Google Sign In - UPDATED
  const handleGoogleAuth = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success("Signed in with Google!");
      navigate("/dashboard"); // ✅ Changed to lowercase
    } catch (error: any) {
      console.error("Google auth error:", error);

      if (error.code === 'auth/popup-closed-by-user') {
        toast.error("Sign in was cancelled");
      } else if (error.code === 'auth/popup-blocked') {
        toast.error("Popup was blocked. Please allow popups for this site");
      } else {
        toast.error(error.message || "Google sign-in failed");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-stone-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Icons */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-20 left-20 text-amber-200/30 animate-bounce"
          style={{ animationDelay: "0s", animationDuration: "3s" }}
        >
          <Plane size={40} />
        </div>
        <div
          className="absolute top-40 right-32 text-stone-300/40 animate-bounce"
          style={{ animationDelay: "1s", animationDuration: "4s" }}
        >
          <Compass size={35} />
        </div>
        <div
          className="absolute bottom-40 left-16 text-orange-200/30 animate-bounce"
          style={{ animationDelay: "2s", animationDuration: "3.5s" }}
        >
          <Camera size={30} />
        </div>
        <div
          className="absolute bottom-20 right-20 text-amber-300/40 animate-bounce"
          style={{ animationDelay: "0.5s", animationDuration: "4.5s" }}
        >
          <MapPin size={38} />
        </div>
      </div>

      {/* Auth Card */}
      <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-md border border-stone-200/50 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-3 rounded-2xl shadow-lg">
              <Compass className="text-white" size={32} />
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-700 via-orange-600 to-stone-700 bg-clip-text text-transparent">
            FindMyPath
          </h1>
          <p className="text-stone-600 mt-2">
            {isSignUp
              ? "Start your travel journey today"
              : "Welcome back, fellow traveler"}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex mb-8 bg-stone-100 rounded-2xl p-1">
          <button
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${!isSignUp
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg"
                : "text-stone-600 hover:text-stone-800"
              }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 ${isSignUp
                ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg"
                : "text-stone-600 hover:text-stone-800"
              }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <div className="space-y-6">
          {isSignUp && (
            <div className="group">
              <label className="block text-stone-700 font-medium mb-2">
                Full Name
              </label>
              <div className="relative">
                <User
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400"
                  size={20}
                />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  className="w-full pl-12 pr-4 py-4 border-2 border-stone-200 rounded-2xl focus:outline-none focus:border-amber-400 transition-colors"
                  required={isSignUp}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="group">
            <label className="block text-stone-700 font-medium mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400"
                size={20}
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                className="w-full pl-12 pr-4 py-4 border-2 border-stone-200 rounded-2xl focus:outline-none focus:border-amber-400 transition-colors"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="group">
            <label className="block text-stone-700 font-medium mb-2">
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400"
                size={20}
              />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder={
                  isSignUp
                    ? "Create a strong password (min. 6 characters)"
                    : "Enter your password"
                }
                className="w-full pl-12 pr-12 py-4 border-2 border-stone-200 rounded-2xl focus:outline-none focus:border-amber-400 transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Confirm Password (Sign Up only) */}
          {isSignUp && (
            <div className="group">
              <label className="block text-stone-700 font-medium mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-stone-400"
                  size={20}
                />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm your password"
                  className="w-full pl-12 pr-4 py-4 border-2 border-stone-200 rounded-2xl focus:outline-none focus:border-amber-400 transition-colors"
                  required={isSignUp}
                />
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold py-4 px-6 rounded-2xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                {isSignUp ? "Creating Account..." : "Signing In..."}
              </div>
            ) : isSignUp ? (
              "Start My Journey"
            ) : (
              "Continue Exploring"
            )}
          </button>

          {/* Google Button */}
          <button
            onClick={handleGoogleAuth}
            className="w-full mt-4 bg-white border-2 border-stone-300 text-stone-700 font-semibold py-3 px-6 rounded-2xl flex items-center justify-center gap-2 hover:bg-stone-50 hover:border-stone-400 transition-all duration-300"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
};

export default FindMyPathAuth;