import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../../Utils/firebase';
import { signOut } from 'firebase/auth';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Signout: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleSignOut = async () => {
      try {
        await signOut(auth);
        toast.success('Signed out successfully');
        navigate('/login');
      } catch (error) {
        console.error('Error signing out:', error);
        toast.error('Failed to sign out');
      }
    };

    handleSignOut();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-2xl font-bebas mb-4">Signing out...</h1>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-black mx-auto"></div>
      </motion.div>
    </div>
  );
};

export default Signout; 