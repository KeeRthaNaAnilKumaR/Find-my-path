import { useState } from "react";
import { motion } from "framer-motion";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../Utils/firebase";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userName, setUserName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const showConfirmPassword = false;
  const [passwordStrength, setPasswordStrength] = useState({
    minLength: false,
    lowercase: false,
    uppercase: false,
    number: false,
    specialChar: false,
  });

  const navigate = useNavigate();

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);

    setPasswordStrength({
      minLength: value.length >= 8,
      lowercase: /[a-z]/.test(value),
      uppercase: /[A-Z]/.test(value),
      number: /\d/.test(value),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(value),
    });
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    const toastId = toast.loading("Creating account...");

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: userName });
      toast.success("Account created successfully!", { id: toastId });
      navigate("/home");
    } catch (err) {
      toast.error("Signup failed: " + err, { id: toastId });
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-black flex flex-col lg:flex-row overflow-hidden">
      {/* Left side image with overlay */}
      <div className="relative w-full lg:w-1/2 h-[300px] lg:h-auto overflow-hidden">
        <img
          src="./landing.jpg"
          alt="Signup Visual"
          className="w-full h-full object-cover"
        />
        {/* App name overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <motion.h2
            className="text-white text-4xl sm:text-5xl md:text-6xl font-bold"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            Plan My Trip
          </motion.h2>
        </div>

        {/* CSS wave */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] hidden sm:block lg:hidden">
          <svg
            className="relative block w-[calc(100%+1.3px)] h-[60px]"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1440 320"
          >
            <path
              fill="#ffffff"
              fillOpacity="1"
              d="M0,224L60,213.3C120,203,240,181,360,186.7C480,192,600,224,720,234.7C840,245,960,235,1080,213.3C1200,192,1320,160,1380,144L1440,128L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
            ></path>
          </svg>
        </div>
      </div>

      {/* Right side form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 py-12 sm:px-12 space-y-6">
        <motion.h1
          className="text-5xl sm:text-6xl font-bebas"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          Create Account
        </motion.h1>
        <p className="text-gray-600 font-poppins text-base sm:text-lg">
          Sign up to start planning your next big adventure.
        </p>

        <form className="space-y-4" onSubmit={handleSignup}>
          <input
            type="text"
            placeholder="Full Name"
            className="w-full px-4 py-3 border border-gray-300 rounded-md font-poppins"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 border border-gray-300 rounded-md font-poppins"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="w-full px-4 py-3 border border-gray-300 rounded-md font-poppins"
              value={password}
              onChange={handlePasswordChange}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-4 top-3 text-gray-500"
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
            {/* Password strength display */}
            {password && (
              <div className="absolute top-16 left-0 w-full z-20 bg-white shadow-lg border border-gray-300 rounded-md p-2 space-y-2">
                <div className={`flex justify-between ${passwordStrength.minLength ? "text-green-500" : "text-red-500"}`}>
                  <span>8+ Characters</span>
                  {passwordStrength.minLength && <span>&#10003;</span>}
                </div>
                <div className={`flex justify-between ${passwordStrength.lowercase ? "text-green-500" : "text-red-500"}`}>
                  <span>One Lowercase Letter</span>
                  {passwordStrength.lowercase && <span>&#10003;</span>}
                </div>
                <div className={`flex justify-between ${passwordStrength.uppercase ? "text-green-500" : "text-red-500"}`}>
                  <span>One Uppercase Letter</span>
                  {passwordStrength.uppercase && <span>&#10003;</span>}
                </div>
                <div className={`flex justify-between ${passwordStrength.number ? "text-green-500" : "text-red-500"}`}>
                  <span>One Number</span>
                  {passwordStrength.number && <span>&#10003;</span>}
                </div>
                <div className={`flex justify-between ${passwordStrength.specialChar ? "text-green-500" : "text-red-500"}`}>
                  <span>One Special Character</span>
                  {passwordStrength.specialChar && <span>&#10003;</span>}
                </div>
              </div>
            )}
          </div>

          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            className="w-full px-4 py-3 border border-gray-300 rounded-md font-poppins"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <div className="relative">
            <button
              type="submit"
              disabled={
                !email ||
                !password ||
                !confirmPassword ||
                password !== confirmPassword ||
                !userName
              }
              className="w-full py-3 px-6 bg-green-500 text-white rounded-md disabled:bg-gray-400"
            >
              Sign Up
            </button>
          </div>
        </form>

        {/* Get Started button */}
        <button
          onClick={() => navigate("/home")}
          className="mt-4 text-sm text-blue-600 hover:underline font-poppins"
        >
          Already have an account? Get Started
        </button>
      </div>
    </div>
  );
};

export default Signup;
