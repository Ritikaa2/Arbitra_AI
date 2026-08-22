import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForVocalPersona",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "vocalpersona-ai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "vocalpersona-ai",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "vocalpersona-ai.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef"
};

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Request profile and email scopes
googleProvider.addScope('profile');
googleProvider.addScope('email');

/**
 * Direct Google Sign-In with Popup using Firebase Authentication
 */
export const signInWithGoogleViaFirebase = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    return {
      success: true,
      email: user.email,
      name: user.displayName || user.email?.split('@')[0] || 'Google User',
      avatar_url: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.email)}`,
      uid: user.uid,
    };
  } catch (error) {
    console.warn('Firebase signInWithPopup notice:', error.code, error.message);
    return {
      success: false,
      code: error.code,
      message: error.message,
    };
  }
};
