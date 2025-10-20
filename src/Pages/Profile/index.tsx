import React, { useState, useEffect } from 'react';
import { Camera, Edit2, Lock, Mail, LogOut, Trash2, Plus, Home, Compass, User, Settings, MapPin, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { auth } from '../../Utils/firebase'; // <-- kept exactly as in your firebase code
import {
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  deleteUser,
  signOut
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const db = getFirestore();

export default function ProfileIntegrated() {
  // From Firebase code - kept variable names unchanged
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // UI specific states (from your ProfilePage UI)
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordReset, setShowPasswordReset] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Bio state (persisted to Firestore)
  const [bio, setBio] = useState('Adventure seeker | Mountain lover | Finding my path one journey at a time ✨');
  const [editingBio, setEditingBio] = useState(false);
  const [savingBio, setSavingBio] = useState(false);

  // Saved trips + search
  const [tripSearch, setTripSearch] = useState('');
  const [savedTrips, setSavedTrips] = useState([
    { id: 1, name: 'Swiss Alps Adventure', image: '🏔️', date: 'Oct 2024' },
    { id: 2, name: 'Bali Retreat', image: '🏝️', date: 'Dec 2024' },
    { id: 3, name: 'Northern Lights Quest', image: '🌌', date: 'Jan 2025' },
    { id: 4, name: 'Tokyo Cherry Blossoms', image: '🌸', date: 'Mar 2025' },
  ]);

  const navigate = useNavigate();

  // Load current user's display name, email, and bio from Firestore
  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      setDisplayName(user.displayName || '');
      setEmail(user.email || '');
      // load bio from Firestore
      (async () => {
        try {
          const userDoc = doc(db, 'users', user.uid);
          const snap = await getDoc(userDoc);
          if (snap.exists()) {
            const data = snap.data() as any;
            if (data.bio) setBio(data.bio);
            // optionally load savedTrips from Firestore here if you later want to persist trips
            if (Array.isArray(data.savedTrips)) {
              setSavedTrips(data.savedTrips);
            }
          }
        } catch (err) {
          console.error('Failed to load user data from Firestore', err);
        }
      })();
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // ===== Firebase actions (kept names and logic) =====
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error('No authenticated user found');
      return;
    }

    const toastId = toast.loading('Updating password...');

    try {
      // Re-authenticate user before password change
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);

      toast.success('Password updated successfully', { id: toastId });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update password', { id: toastId });
    }
  };

  const handleUpdateDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
      toast.error('No authenticated user found');
      return;
    }

    const toastId = toast.loading('Updating display name...');

    try {
      await updateProfile(user, {
        displayName: displayName
      });
      toast.success('Display name updated successfully', { id: toastId });
    } catch (error: any) {
      toast.error(error.message || 'Failed to update display name', { id: toastId });
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    const toastId = toast.loading('Sending password reset email...');

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent', { id: toastId });
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email', { id: toastId });
    }
  };

  const handleDeleteAccount = async () => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error('No authenticated user found');
      return;
    }

    const toastId = toast.loading('Deleting account...');

    try {
      // Re-authenticate user before deletion
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Delete the user
      await deleteUser(user);

      toast.success('Account deleted successfully', { id: toastId });
      navigate('/login');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete account', { id: toastId });
      setIsDeleting(false);
    }
  };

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

  // ===== Firestore: save bio (and optionally saved trips) =====
  const handleSaveBio = async () => {
    const user = auth.currentUser;
    if (!user) {
      toast.error('No authenticated user found');
      return;
    }

    setSavingBio(true);
    const toastId = toast.loading('Saving bio...');

    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { bio }, { merge: true }); // merge to preserve other fields
      toast.success('Bio saved', { id: toastId });
      setEditingBio(false);
    } catch (err: any) {
      console.error('Failed to save bio', err);
      toast.error('Failed to save bio', { id: toastId });
    } finally {
      setSavingBio(false);
    }
  };

  // Optionally: function to save updated savedTrips to Firestore if you want
  const persistSavedTrips = async (trips: any[]) => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const userRef = doc(db, 'users', user.uid);
      await setDoc(userRef, { savedTrips: trips }, { merge: true });
    } catch (err) {
      console.error('Failed to persist saved trips', err);
    }
  };

  // Filtered trips based on tripSearch
  const filteredTrips = savedTrips.filter((t) =>
    t.name.toLowerCase().includes(tripSearch.toLowerCase())
  );

  // UI: Save changes to username locally & via Firebase updateProfile on submit form (we already have handleUpdateDisplayName)
  // For convenience, connect the small edit icon near display name to toggle edit mode
  // The Update Display Name section will call handleUpdateDisplayName

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold">Find My Path</h1>
          <p className="text-amber-100 text-sm mt-1">Your journey, your story</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header Section */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-amber-200 to-orange-200 rounded-full blur-3xl opacity-30 -mr-32 -mt-32"></div>

          <div className="relative flex flex-col items-center">
            {/* Profile Photo */}
            <div className="relative group mb-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-5xl shadow-lg">
                👤
              </div>
              <button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg border-2 border-amber-300 hover:bg-amber-50 transition-all duration-300 hover:scale-110">
                <Camera className="w-5 h-5 text-orange-500" />
              </button>
            </div>

            {/* Username / Edit */}
            <div className="flex items-center gap-2 mb-2">
              {isEditing ? (
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="text-2xl font-bold text-gray-800 border-b-2 border-amber-400 focus:outline-none px-2"
                />
              ) : (
                <h2 className="text-2xl font-bold text-gray-800">{displayName || 'Your Name'}</h2>
              )}
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="text-amber-500 hover:text-orange-500 transition-colors"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            </div>

            {/* Bio - editable and persisted to Firestore */}
            <div className="w-full max-w-md mb-4">
              {editingBio ? (
                <>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full text-center text-gray-600 border-2 border-amber-300 rounded-lg p-2 focus:outline-none focus:border-orange-400"
                    rows={3}
                  />
                  <div className="flex gap-2 justify-center mt-3">
                    <button
                      onClick={handleSaveBio}
                      disabled={savingBio}
                      className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-5 py-2 rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105"
                    >
                      {savingBio ? 'Saving...' : 'Save Bio'}
                    </button>
                    <button
                      onClick={() => {
                        // If cancel, reload bio from Firestore (or keep current if not saved)
                        const user = auth.currentUser;
                        if (user) {
                          getDoc(doc(db, 'users', user.uid)).then((snap) => {
                            if (snap.exists()) {
                              const data = snap.data() as any;
                              if (data.bio) setBio(data.bio);
                            }
                            setEditingBio(false);
                          }).catch(() => setEditingBio(false));
                        } else {
                          setEditingBio(false);
                        }
                      }}
                      className="bg-gray-200 text-gray-700 px-5 py-2 rounded-full hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-gray-600 text-center">{bio}</p>
                  <div className="flex justify-center mt-3">
                    <button
                      onClick={() => setEditingBio(true)}
                      className="text-amber-500 hover:text-orange-500 transition-colors text-sm"
                    >
                      Edit bio
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-6 text-center">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl px-6 py-3">
                <div className="flex items-center gap-2 text-orange-600 mb-1">
                  <MapPin className="w-4 h-4" />
                  <span className="font-bold text-xl">12</span>
                </div>
                <p className="text-xs text-gray-600">Trips Explored</p>
              </div>
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-xl px-6 py-3">
                <div className="flex items-center gap-2 text-orange-600 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="font-bold text-sm">Jan 2024</span>
                </div>
                <p className="text-xs text-gray-600">Member Since</p>
              </div>
            </div>

            {isEditing && (
              <div className="mt-4 flex gap-2">
                <form onSubmit={handleUpdateDisplayName}>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all duration-300 hover:scale-105"
                  >
                    Save Name
                  </button>
                </form>
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-200 text-gray-700 px-6 py-2 rounded-full hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Saved Trips Section */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-500" />
              My Saved Trips
            </h3>

            <div className="flex items-center gap-3">
              <input
                type="text"
                placeholder="Search your trips..."
                value={tripSearch}
                onChange={(e) => setTripSearch(e.target.value)}
                className="px-4 py-2 border border-amber-100 rounded-xl focus:outline-none"
              />
              <button
                onClick={() => {
                  // example: persistSavedTrips if you want to save changed trips
                  persistSavedTrips(savedTrips);
                  toast.success('Saved trips persisted (if enabled)');
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl"
              >
                Save
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {filteredTrips.map((trip) => (
              <div
                key={trip.id}
                className="bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl p-4 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer group"
              >
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{trip.image}</div>
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors">{trip.name}</h4>
                    <p className="text-sm text-gray-600">{trip.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add New Trip Card */}
          <div
            className="border-2 border-dashed border-amber-300 rounded-2xl p-6 hover:border-orange-400 hover:bg-gradient-to-br hover:from-amber-50 hover:to-orange-50 transition-all duration-300 cursor-pointer group"
            onClick={() => {
              const newTrip = {
                id: Date.now(),
                name: 'New Trip',
                image: '🧭',
                date: 'TBD',
              };
              const next = [newTrip, ...savedTrips];
              setSavedTrips(next);
              persistSavedTrips(next);
              toast.success('New trip placeholder added');
            }}
          >
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <p className="font-bold text-gray-700 group-hover:text-orange-600 transition-colors">Plan Your Next Adventure</p>
              <p className="text-sm text-gray-500">Start creating a new trip</p>
            </div>
          </div>
        </div>

        {/* Account Management Section */}
        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5 text-orange-500" />
            Account Settings
          </h3>

          <div className="space-y-3">
            {/* Update Email */}
            <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl hover:shadow-md transition-all duration-300 group">
              <Mail className="w-5 h-5 text-orange-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent focus:outline-none text-gray-700"
              />
              <button
                onClick={(e) => {
                  // Changing email with Firebase requires reauth + updateEmail — not implemented here automatically.
                  // You can guide user to 'send reset email' or implement updateEmail flow.
                  toast('To change email, implement updateEmail flow with re-authentication', { icon: 'ℹ️' });
                }}
                className="text-amber-600 hover:text-orange-600 transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>

            {/* Reset Password (collapsible) */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl overflow-hidden">
              <button
                onClick={() => setShowPasswordReset(!showPasswordReset)}
                className="w-full flex items-center gap-3 p-4 hover:shadow-md transition-all duration-300"
              >
                <Lock className="w-5 h-5 text-orange-500" />
                <span className="flex-1 text-left text-gray-700 font-medium">Reset Password</span>
                <span className="text-amber-600 text-sm">{showPasswordReset ? '▲' : '▼'}</span>
              </button>

              {showPasswordReset && (
                <div className="px-4 pb-4 space-y-2">
                  <form onSubmit={handleResetPassword} className="space-y-2">
                    <input
                      type="password"
                      placeholder="Current Password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full p-3 bg-white border-2 border-amber-200 rounded-lg focus:outline-none focus:border-orange-400"
                      required
                    />
                    <input
                      type="password"
                      placeholder="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full p-3 bg-white border-2 border-amber-200 rounded-lg focus:outline-none focus:border-orange-400"
                      required
                    />
                    <input
                      type="password"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full p-3 bg-white border-2 border-amber-200 rounded-lg focus:outline-none focus:border-orange-400"
                      required
                    />
                    <button type="submit" className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white py-2 rounded-lg hover:shadow-lg transition-all duration-300">
                      Update Password
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Forgot Password */}
            <form onSubmit={handleForgotPassword}>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl hover:shadow-md transition-all duration-300 group">
                <Mail className="w-5 h-5 text-orange-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-transparent focus:outline-none text-gray-700"
                />
                <button type="submit" className="px-4 py-2 bg-black text-white rounded-lg">Send Reset Email</button>
              </div>
            </form>

            {/* Sign Out */}
            <button onClick={handleSignOut} className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl hover:shadow-md transition-all duration-300 group">
              <LogOut className="w-5 h-5 text-orange-500" />
              <span className="flex-1 text-left text-gray-700 font-medium">Sign Out</span>
            </button>

            {/* Delete Account */}
            <div className="bg-gradient-to-r from-red-50 to-rose-50 rounded-xl overflow-hidden">
              <button
                onClick={() => {
                  setShowDeleteConfirm(!showDeleteConfirm);
                  setIsDeleting(false);
                }}
                className="w-full flex items-center gap-3 p-4 hover:shadow-md transition-all duration-300"
              >
                <Trash2 className="w-5 h-5 text-red-500" />
                <span className="flex-1 text-left text-red-700 font-medium">Delete Account</span>
              </button>

              {showDeleteConfirm && (
                <div className="px-4 pb-4">
                  {!isDeleting ? (
                    <>
                      <p className="text-sm text-red-600 mb-3">⚠️ This action cannot be undone. All your data will be permanently deleted.</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setIsDeleting(true);
                          }}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Delete Account
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(false)}
                          className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm font-poppins text-red-600">Enter your current password to confirm deletion</p>
                      <input
                        type="password"
                        placeholder="Current Password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full p-3 bg-white border-2 border-amber-200 rounded-lg focus:outline-none focus:border-orange-400"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleDeleteAccount}
                          className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                        >
                          Yes, Delete Account
                        </button>
                        <button
                          onClick={() => setIsDeleting(false)}
                          className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-amber-200 shadow-2xl">
        <div className="max-w-4xl mx-auto flex justify-around items-center py-3">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all duration-300 ${activeTab === 'home' ? 'bg-gradient-to-br from-amber-100 to-orange-100 text-orange-600' : 'text-gray-400 hover:text-orange-500'}`}
          >
            <Home className="w-6 h-6" />
            <span className="text-xs font-medium">Home</span>
          </button>
          <button
            onClick={() => setActiveTab('explore')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all duration-300 ${activeTab === 'explore' ? 'bg-gradient-to-br from-amber-100 to-orange-100 text-orange-600' : 'text-gray-400 hover:text-orange-500'}`}
          >
            <Compass className="w-6 h-6" />
            <span className="text-xs font-medium">Explore</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all duration-300 ${activeTab === 'profile' ? 'bg-gradient-to-br from-amber-100 to-orange-100 text-orange-600' : 'text-gray-400 hover:text-orange-500'}`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Profile</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-all duration-300 ${activeTab === 'settings' ? 'bg-gradient-to-br from-amber-100 to-orange-100 text-orange-600' : 'text-gray-400 hover:text-orange-500'}`}
          >
            <Settings className="w-6 h-6" />
            <span className="text-xs font-medium">Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
}
