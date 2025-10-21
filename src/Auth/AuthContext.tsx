import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { auth, db } from "../Utils/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { isAutoAdminEmail, makeUserAdmin } from "../Utils/adminutils"; // ADD THIS IMPORT

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      console.log("Auth state changed:", currentUser?.email);
      
      if (currentUser) {
        setUser(currentUser);
        try {
          // Check if user is admin
          const adminRef = doc(db, "admin", currentUser.uid);
          const adminSnap = await getDoc(adminRef);
          
          if (adminSnap.exists()) {
            // User is already admin
            setIsAdmin(true);
            console.log("User is admin:", currentUser.email);
          } else if (isAutoAdminEmail(currentUser.email || '')) {
            // Auto-grant admin privileges for admin emails
            console.log("Auto-granting admin privileges to:", currentUser.email);
            await makeUserAdmin(currentUser.uid, {
              email: currentUser.email!,
              name: currentUser.displayName || 'Admin User'
            });
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
          
        } catch (error) {
          console.error("Error checking/admin setup:", error);
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;