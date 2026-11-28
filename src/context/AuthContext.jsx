import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import toast from 'react-hot-toast';
import { auth, db, googleProvider } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const pendingRoleRef = useRef('customer');

  useEffect(() => {
    let unsubProfile = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snap = await getDoc(userRef);
        const chosenRole = pendingRoleRef.current || 'customer';

        if (!snap.exists()) {
          const isKitchenRole = chosenRole === 'kitchen';
          const isRiderRole = chosenRole === 'rider';

          const initialProfile = {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName || 'EmberEats User',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || '',
            activeRole: chosenRole,
            isKitchen: isKitchenRole,
            isRider: isRiderRole,
            isOnline: false,
            phone: '',
            address: '',
            vehicleType: '',
            createdAt: serverTimestamp(),
          };

          await setDoc(userRef, initialProfile);
        } else {
          // Existing user: Sync display name & photo without overriding role
          const existingData = snap.data();
          const updates = {};
          if (firebaseUser.displayName && firebaseUser.displayName !== existingData.name) {
            updates.name = firebaseUser.displayName;
          }
          if (firebaseUser.email && firebaseUser.email !== existingData.email) {
            updates.email = firebaseUser.email;
          }
          if (firebaseUser.photoURL && firebaseUser.photoURL !== existingData.photoURL) {
            updates.photoURL = firebaseUser.photoURL;
          }
          if (Object.keys(updates).length > 0) {
            await updateDoc(userRef, updates);
          }
        }

        unsubProfile = onSnapshot(
          userRef,
          (docSnap) => {
            if (docSnap.exists()) {
              setProfile({ id: docSnap.id, ...docSnap.data() });
            }
            setLoading(false);
          },
          (err) => {
            console.error('Profile snapshot error:', err);
            setLoading(false);
          }
        );
      } catch (err) {
        console.error('User initialization error:', err);
        toast.error('Unable to synchronize profile.');
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  async function signInWithEmail(email, password) {
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      toast.success('Signed in successfully.');
      return result.user;
    } catch (err) {
      let message = 'Unable to sign in. Please verify your credentials.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        message = 'Invalid email address or password.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid email address.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Access temporarily disabled due to multiple failed attempts. Try again later.';
      }
      toast.error(message);
      throw err;
    }
  }

  async function signUpWithEmail(email, password, displayName, role = 'customer') {
    pendingRoleRef.current = role;
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (displayName?.trim()) {
        await updateFirebaseProfile(result.user, { displayName: displayName.trim() });
      }
      toast.success('Account created successfully.');
      return result.user;
    } catch (err) {
      let message = 'Unable to create account. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        message = 'An account already exists with this email address. Please sign in.';
      } else if (err.code === 'auth/weak-password') {
        message = 'Password must be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid email address.';
      }
      toast.error(message);
      throw err;
    }
  }

  async function signInWithGoogle(preferredRole = 'customer') {
    pendingRoleRef.current = preferredRole;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      toast.success(`Signed in as ${result.user.displayName || result.user.email}`);
      return result.user;
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('Google sign-in failed:', err);
        toast.error('Google sign-in was not completed.');
      }
      throw err;
    }
  }

  async function logout() {
    try {
      sessionStorage.removeItem('embereats_selected_role');
      await signOut(auth);
      toast.success('Signed out.');
    } catch (err) {
      console.error('Sign out error:', err);
      toast.error('Could not sign out.');
    }
  }

  async function updateUserProfile(fields) {
    if (!user) return;
    await updateDoc(doc(db, 'users', user.uid), fields);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
