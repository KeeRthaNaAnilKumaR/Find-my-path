import { doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';
import { db } from './firebase';

// Admin email patterns that should automatically get admin privileges
const ADMIN_EMAIL_PATTERNS = [
  'admin@',
  'administrator@',
  'superadmin@'
];

// Check if email should be auto-admin
export const isAutoAdminEmail = (email: string): boolean => {
  return ADMIN_EMAIL_PATTERNS.some(pattern => 
    email.toLowerCase().includes(pattern.toLowerCase())
  );
};

// Make a user an admin
export const makeUserAdmin = async (userId: string, userData: { email: string; name?: string }): Promise<void> => {
  try {
    const adminRef = doc(db, 'admin', userId);
    await setDoc(adminRef, {
      email: userData.email,
      name: userData.name || 'Admin User',
      createdAt: new Date().toISOString(),
      isActive: true
    });
    console.log(`User ${userData.email} granted admin privileges`);
  } catch (error) {
    console.error('Error making user admin:', error);
    throw error;
  }
};

// Remove admin privileges from user
export const removeUserAdmin = async (userId: string): Promise<void> => {
  try {
    const adminRef = doc(db, 'admin', userId);
    await deleteDoc(adminRef);
    console.log(`Admin privileges removed from user ${userId}`);
  } catch (error) {
    console.error('Error removing admin privileges:', error);
    throw error;
  }
};

// Check if user is admin
export const checkUserIsAdmin = async (userId: string): Promise<boolean> => {
  try {
    const adminRef = doc(db, 'admin', userId);
    const adminSnap = await getDoc(adminRef);
    return adminSnap.exists();
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};