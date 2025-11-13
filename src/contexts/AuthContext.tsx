import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  sendEmailVerification,
  UserCredential
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { User, AuthSyncRequest, AuthSyncResponse } from '@/types';
import { apiClient } from '@/lib/api';
import toast from 'react-hot-toast';

// Auth Context Types
interface AuthContextType {
  // User state
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  
  // Auth methods
  login: (email: string, password: string) => Promise<UserCredential>;
  signup: (email: string, password: string, displayName: string) => Promise<UserCredential>;
  loginWithGoogle: () => Promise<UserCredential>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUserProfile: (displayName: string, photoURL?: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  
  // Utility methods
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Auth Provider Component
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync Firebase user with backend
  const syncUserWithBackend = async (firebaseUser: FirebaseUser): Promise<User | null> => {
    try {
      // For new users, we need to generate a username and collect profile info
      const displayName = firebaseUser.displayName || 'User';
      const [firstName, ...lastNameParts] = displayName.split(' ');
      const lastName = lastNameParts.join(' ');

      // Generate a username from email or display name
      const username = firebaseUser.email?.split('@')[0] ||
                     displayName.toLowerCase().replace(/\s+/g, '') ||
                     `user${Date.now()}`;

      const syncRequest = {
        username,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
        profilePicture: firebaseUser.photoURL || undefined,
      };

      const backendUser = await apiClient.post<AuthSyncResponse['data']>('/auth/sync', syncRequest);

      // Transform backend response to frontend User type
      return {
        id: backendUser._id,
        email: backendUser.email,
        displayName: `${backendUser.firstName || ''} ${backendUser.lastName || ''}`.trim() || backendUser.username,
        photoURL: backendUser.profilePicture,
        resumeCredits: backendUser.resumeCredits,
        interviewCredits: backendUser.interviewCredits,
        plan: backendUser.tier === 'premium' ? 'pro' : 'free',
        features: [
          { id: '1', name: 'resume-analysis', enabled: true, limit: backendUser.resumeCredits },
          { id: '2', name: 'interview-practice', enabled: true, limit: backendUser.interviewCredits },
        ],
        createdAt: new Date().toISOString(),
        lastActive: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Failed to sync user with backend:', error);

      toast.error('Failed to sync user data');
      return null;
    }
  };

  // Handle auth state changes
  useEffect(() => {
    if (!auth) {
      // Firebase not initialized, set loading to false
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setFirebaseUser(firebaseUser);

      if (firebaseUser) {
        // User is signed in
        try {
          const userData = await syncUserWithBackend(firebaseUser);
          setUser(userData);
        } catch (error) {
          console.error('Error syncing user:', error);
          setUser(null);
        }
      } else {
        // User is signed out
        setUser(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Login with email and password
  const login = async (email: string, password: string): Promise<UserCredential> => {
    if (!auth) {
      toast.error('Authentication not available. Please check your configuration.');
      throw new Error('Firebase Auth not initialized');
    }

    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      toast.success('Successfully signed in!');
      return result;
    } catch (error: any) {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
      throw error;
    }
  };

  // Sign up with email and password
  const signup = async (email: string, password: string, displayName: string): Promise<UserCredential> => {
    if (!auth) {
      toast.error('Authentication not available. Please check your configuration.');
      throw new Error('Firebase Auth not initialized');
    }

    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);

      // Update user profile with display name
      await updateProfile(result.user, { displayName });

      // Send email verification
      await sendEmailVerification(result.user);

      toast.success('Account created successfully! Please check your email for verification.');
      return result;
    } catch (error: any) {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
      throw error;
    }
  };

  // Login with Google
  const loginWithGoogle = async (): Promise<UserCredential> => {
    if (!auth) {
      toast.error('Authentication not available. Please check your configuration.');
      throw new Error('Firebase Auth not initialized');
    }

    try {
      const result = await signInWithPopup(auth, googleProvider);
      toast.success('Successfully signed in with Google!');
      return result;
    } catch (error: any) {
      if (error.code !== 'auth/popup-closed-by-user') {
        const errorMessage = getAuthErrorMessage(error.code);
        toast.error(errorMessage);
      }
      throw error;
    }
  };

  // Logout
  const logout = async (): Promise<void> => {
    if (!auth) {
      setUser(null);
      setFirebaseUser(null);
      return;
    }

    try {
      await signOut(auth);
      setUser(null);
      setFirebaseUser(null);
      toast.success('Successfully signed out');
    } catch (error: any) {
      console.error('Logout error:', error);
      toast.error('Failed to sign out');
      throw error;
    }
  };

  // Reset password
  const resetPassword = async (email: string): Promise<void> => {
    if (!auth) {
      toast.error('Authentication not available. Please check your configuration.');
      throw new Error('Firebase Auth not initialized');
    }

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error: any) {
      const errorMessage = getAuthErrorMessage(error.code);
      toast.error(errorMessage);
      throw error;
    }
  };

  // Update user profile
  const updateUserProfile = async (displayName: string, photoURL?: string): Promise<void> => {
    if (!firebaseUser) throw new Error('No user logged in');
    
    try {
      await updateProfile(firebaseUser, { displayName, photoURL });
      
      // Refresh user data
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error('Failed to update profile');
      throw error;
    }
  };

  // Send email verification
  const sendVerificationEmail = async (): Promise<void> => {
    if (!firebaseUser) throw new Error('No user logged in');
    
    try {
      await sendEmailVerification(firebaseUser);
      toast.success('Verification email sent!');
    } catch (error: any) {
      console.error('Email verification error:', error);
      toast.error('Failed to send verification email');
      throw error;
    }
  };

  // Refresh user data
  const refreshUser = async (): Promise<void> => {
    if (!firebaseUser) return;
    
    try {
      await firebaseUser.reload();
      const userData = await syncUserWithBackend(firebaseUser);
      setUser(userData);
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  };

  // Helper function to get user-friendly error messages
  const getAuthErrorMessage = (errorCode: string): string => {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No account found with this email address.';
      case 'auth/wrong-password':
        return 'Incorrect password. Please try again.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists.';
      case 'auth/weak-password':
        return 'Password should be at least 6 characters long.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please try again later.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your connection.';
      case 'auth/popup-blocked':
        return 'Popup was blocked. Please allow popups and try again.';
      case 'auth/cancelled-popup-request':
        return 'Only one popup request is allowed at one time.';
      default:
        return 'An error occurred. Please try again.';
    }
  };

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    login,
    signup,
    loginWithGoogle,
    logout,
    resetPassword,
    updateUserProfile,
    sendVerificationEmail,
    refreshUser,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Export context for advanced usage
export { AuthContext };
