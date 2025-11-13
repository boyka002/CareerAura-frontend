import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';

// Firebase configuration interface
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

// Firebase configuration with environment variables and fallbacks
const getFirebaseConfig = (): FirebaseConfig => {
  // Try to get from environment variables first, then use fallbacks
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBB6OBf-X5zdAx9ARsmRD5MiO8zDjiPCcA',
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'career-aura-7760.firebaseapp.com',
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'career-aura-7760',
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'career-aura-7760.firebasestorage.app',
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '314781270406',
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:314781270406:web:640f44839853fde748ec07',
  };

  // Check if we're using environment variables or fallbacks
  const usingEnvVars = !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );

  console.log(usingEnvVars
    ? '✅ Firebase configuration loaded from environment variables'
    : '⚠️ Firebase configuration using fallback values (env vars not loaded)'
  );

  return config;
};

const firebaseConfig = getFirebaseConfig();

// Initialize Firebase app (singleton pattern) - only if proper credentials are available
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;

const hasValidCredentials = true;

if (hasValidCredentials) {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0]!;
  }

  // Initialize Firebase services
  auth = getAuth(app);
  storage = getStorage(app);
} else {
  console.warn('Firebase not initialized due to missing credentials');
}

// Export Firebase services (can be null in development)
export { auth, storage };

// Development emulator setup
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development' && auth && storage) {
  // Only run emulator setup in browser and development mode
  const isEmulatorSetup = sessionStorage.getItem('firebase-emulator-setup');

  if (!isEmulatorSetup) {
    try {
      // Connect to Auth emulator
      if (process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST) {
        connectAuthEmulator(
          auth,
          `http://${process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST}`,
          { disableWarnings: true }
        );
      }

      // Connect to Storage emulator
      if (process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST) {
        const [host, port] = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST.split(':');
        connectStorageEmulator(storage, host!, parseInt(port!, 10));
      }

      sessionStorage.setItem('firebase-emulator-setup', 'true');
    } catch (error) {
      console.warn('Firebase emulator connection failed:', error);
    }
  }
}

// Auth configuration
if (auth) {
  auth.useDeviceLanguage();
}

// Export the app instance
export default app;

// Utility function to get current user ID token
export const getCurrentUserToken = async (): Promise<string | null> => {
  try {
    if (!auth) return null;
    const user = auth.currentUser;
    if (!user) return null;

    return await user.getIdToken();
  } catch (error) {
    console.error('Error getting user token:', error);
    return null;
  }
};

// Utility function to refresh user token
export const refreshUserToken = async (): Promise<string | null> => {
  try {
    if (!auth) return null;
    const user = auth.currentUser;
    if (!user) return null;

    return await user.getIdToken(true); // Force refresh
  } catch (error) {
    console.error('Error refreshing user token:', error);
    return null;
  }
};

// Firebase app info for debugging
export const getFirebaseInfo = () => ({
  appName: app?.name || 'Not initialized',
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  isEmulator: process.env.NODE_ENV === 'development',
  isInitialized: !!app,
});
