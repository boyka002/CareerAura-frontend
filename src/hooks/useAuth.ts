import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

// Re-export the useAuth hook from context for convenience
export { useAuth } from '@/contexts/AuthContext';

// Additional auth-related hooks can be added here

// Hook to check if user has specific permissions
export function usePermissions() {
  const { user } = useContext(AuthContext) || {};
  
  const hasFeature = (featureName: string): boolean => {
    if (!user?.features) return false;
    return user.features.some(feature => feature.name === featureName && feature.enabled);
  };
  
  const hasCredits = (type: 'resume' | 'interview'): boolean => {
    if (!user) return false;
    return type === 'resume' ? user.resumeCredits > 0 : user.interviewCredits > 0;
  };
  
  const isPlan = (planType: 'free' | 'pro' | 'enterprise'): boolean => {
    return user?.plan === planType;
  };
  
  const isEmailVerified = (): boolean => {
    // This would need to be added to the User type and synced from Firebase
    return true; // Placeholder
  };
  
  return {
    hasFeature,
    hasCredits,
    isPlan,
    isEmailVerified,
    user,
  };
}

// Hook for auth loading states
export function useAuthLoading() {
  const { loading } = useContext(AuthContext) || { loading: true };
  return loading;
}
