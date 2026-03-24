import { signInAnonymously, onAuthStateChanged, Auth } from 'firebase/auth';
import { auth } from './firebase';

let authInitialized = false;

/**
 * Initialize anonymous authentication
 * This allows sync without user login
 */
export const initializeAnonymousAuth = async (): Promise<string | null> => {
  if (authInitialized) {
    console.log('[Auth] Already initialized');
    return auth.currentUser?.uid || null;
  }

  try {
    // Check if already signed in
    if (auth.currentUser) {
      console.log('[Auth] User already signed in:', auth.currentUser.uid);
      authInitialized = true;
      return auth.currentUser.uid;
    }

    // Sign in anonymously
    console.log('[Auth] Signing in anonymously...');
    const result = await signInAnonymously(auth);
    console.log('[Auth] Anonymous sign-in successful:', result.user.uid);
    authInitialized = true;
    return result.user.uid;
  } catch (error) {
    console.error('[Auth] Failed to sign in anonymously:', error);
    return null;
  }
};

/**
 * Setup auth state listener
 */
export const setupAuthStateListener = (callback: (uid: string | null) => void) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      console.log('[Auth] User authenticated:', user.uid);
      callback(user.uid);
    } else {
      console.log('[Auth] User not authenticated');
      callback(null);
    }
  });

  return unsubscribe;
};

/**
 * Get current user UID
 */
export const getCurrentUserId = (): string | null => {
  return auth.currentUser?.uid || null;
};
