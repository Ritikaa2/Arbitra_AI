import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAT1bhlOOLRx3PffOgkuvcy2iIjANKF0dU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "vocalpersonna.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "vocalpersonna",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "vocalpersonna.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "348975928134",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:348975928134:web:1dc4999c05948cfcb20b47",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7M5WDNG87Q"
};

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Custom parameters to always show Google account chooser prompt
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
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
    console.warn('Firebase Google Auth Error:', error.code, error.message);
    let friendlyMessage = error.message;

    if (error.code === 'auth/popup-closed-by-user') {
      friendlyMessage = 'Google Sign-In popup was closed before completing. Please try again.';
    } else if (error.code === 'auth/unauthorized-domain') {
      friendlyMessage = 'This domain is not authorized in Firebase Console. Add localhost in Firebase > Auth > Settings > Authorized Domains.';
    } else if (error.code === 'auth/operation-not-allowed') {
      friendlyMessage = 'Google Sign-In is not enabled in Firebase Console. Enable Google in Firebase > Authentication > Sign-in Method.';
    } else if (error.code === 'auth/popup-blocked') {
      friendlyMessage = 'Popup was blocked by your browser. Please allow popups for Google Sign-In.';
    }

    return {
      success: false,
      code: error.code,
      message: friendlyMessage,
    };
  }
};
