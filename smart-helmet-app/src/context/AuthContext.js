import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export function AuthProvider({ children }) {
  const [user, setUser]         = useState(null);
  const [userDoc, setUserDoc]   = useState(null);
  const [loading, setLoading]   = useState(true);

  // Listen for Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Fetch user Firestore profile
        try {
          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (snap.exists()) setUserDoc(snap.data());
        } catch (e) {
          if (String(e?.message || '').toLowerCase().includes('offline')) {
            console.log('Firestore is offline. Using cached session state.');
          } else {
            console.log('Firestore fetch error:', e.message);
          }
        }
      } else {
        setUserDoc(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signup = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile = { uid: cred.user.uid, name, email, createdAt: Date.now() };
    await setDoc(doc(db, 'users', cred.user.uid), profile);
    setUserDoc(profile);
    return cred;
  };

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, userDoc, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
