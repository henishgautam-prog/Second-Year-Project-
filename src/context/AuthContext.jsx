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
  const pendingRoleRef = useRef(null);
  const pendingNameRef = useRef('');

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

      setLoading(true);
      setUser(firebaseUser);
      const userRef = doc(db, 'users', firebaseUser.uid);

      try {
        const snap = await getDoc(userRef);
        const chosenRole = pendingRoleRef.current || 'customer';
        const chosenName = pendingNameRef.current || firebaseUser.displayName || 'EmberEats User';

        if (!snap.exists()) {
          const initialProfile = {
            uid: firebaseUser.uid,
            name: chosenName,
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || '',
            activeRole: chosenRole,
            isKitchen: false,
            isRider: false,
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

        pendingRoleRef.current = null;
        pendingNameRef.current = '';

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
      console.error('Email sign-in error:', err);
      let message = 'Unable to sign in. Please verify your credentials.';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        message = 'Invalid email address or password.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid email address.';
      } else if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication → Sign-in method.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Access temporarily disabled due to multiple failed attempts. Try again later.';
      } else if (err.code === 'auth/network-request-failed') {
        message = 'Network error. Please check your internet connection and try again.';
      }
      toast.error(message);
      throw err;
    }
  }

  async function signUpWithEmail(email, password, displayName, role) {
    pendingRoleRef.current = role || null;
    pendingNameRef.current = displayName?.trim() || '';
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (role && result.user?.uid) {
        sessionStorage.setItem(`embereats_chosen_role_${result.user.uid}`, role);
      }
      if (displayName?.trim()) {
        await updateFirebaseProfile(result.user, { displayName: displayName.trim() });
      }
      toast.success('Account created successfully.');
      return result.user;
    } catch (err) {
      pendingRoleRef.current = null;
      pendingNameRef.current = '';
      console.error('Account creation error:', err);
      let message = 'Unable to create account. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        message = 'An account already exists with this email address. Please sign in.';
      } else if (err.code === 'auth/weak-password' || err.code === 'auth/password-does-not-meet-requirements') {
        message = 'Password must be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        message = 'Please provide a valid email address.';
      } else if (err.code === 'auth/operation-not-allowed') {
        message = 'Email/Password sign-up is disabled in Firebase Console. Enable it under Authentication → Sign-in method.';
      } else if (err.code === 'auth/network-request-failed') {
        message = 'Network error. Please check your internet connection and try again.';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Too many attempts. Please wait a moment and try again.';
      }
      toast.error(message);
      throw err;
    }
  }

  async function signInWithGoogle(preferredRole = null) {
    pendingRoleRef.current = preferredRole;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (preferredRole && result.user?.uid) {
        sessionStorage.setItem(`embereats_chosen_role_${result.user.uid}`, preferredRole);
      }
      toast.success(`Signed in as ${result.user.displayName || result.user.email}`);
      return result.user;
    } catch (err) {
      pendingRoleRef.current = null;
      if (err.code !== 'auth/popup-closed-by-user') {
        console.error('Google sign-in failed:', err);
        toast.error('Google sign-in was not completed.');
      }
      throw err;
    }
  }

  async function logout() {
    try {
      if (user?.uid) {
        sessionStorage.removeItem(`embereats_chosen_role_${user.uid}`);
      }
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
