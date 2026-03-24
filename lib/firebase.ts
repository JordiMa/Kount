import { initializeApp, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore, enableIndexedDbPersistence } from 'firebase/firestore';

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'UNDEFINED',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'UNDEFINED',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'UNDEFINED',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'UNDEFINED',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'UNDEFINED',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || 'UNDEFINED',
};

console.log('[Firebase] ========== FIREBASE INIT ==========');
console.log('[Firebase] apiKey:', firebaseConfig.apiKey.substring(0, 10) + '...');
console.log('[Firebase] projectId:', firebaseConfig.projectId);
console.log('[Firebase] appId:', firebaseConfig.appId ? firebaseConfig.appId.substring(0, 15) + '...' : 'UNDEFINED');

console.log('[Firebase] Config check:');
console.log('  apiKey:', firebaseConfig.apiKey ? 'SET (length: ' + firebaseConfig.apiKey.length + ')' : 'UNDEFINED');
console.log('  authDomain:', firebaseConfig.authDomain || 'UNDEFINED');
console.log('  projectId:', firebaseConfig.projectId || 'UNDEFINED');
console.log('  storageBucket:', firebaseConfig.storageBucket || 'UNDEFINED');
console.log('  messagingSenderId:', firebaseConfig.messagingSenderId || 'UNDEFINED');
console.log('  appId:', firebaseConfig.appId ? firebaseConfig.appId.substring(0, 10) + '...' : 'UNDEFINED');

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

try {
  app = getApp();
  console.log('[Firebase] Using existing app instance');
} catch {
  console.log('[Firebase] Creating new app instance');
  app = initializeApp(firebaseConfig);
}

try {
  auth = getAuth(app);
  console.log('[Firebase] Auth initialized');
} catch (error) {
  console.error('[Firebase] Failed to initialize auth:', error);
}

try {
  db = getFirestore(app);
  console.log('[Firebase] Firestore initialized');
  
  // Enable offline persistence - handles all sync automatically
  enableIndexedDbPersistence(db).then(() => {
    console.log('[Firebase] Offline persistence enabled');
  }).catch((err: any) => {
    const code = err.code || '';
    if (code === 'failed-precondition') {
      console.log('[Firebase] Offline persistence: failed-precondition');
    } else if (code === 'unimplemented') {
      console.log('[Firebase] Offline persistence: unimplemented');
    }
  });
} catch (error) {
  console.error('[Firebase] Failed to initialize Firestore:', error);
}

export { app, auth, db };
