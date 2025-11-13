import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireEmailVerification?: boolean;
  requiredPlan?: 'free' | 'pro' | 'enterprise';
  requiredFeature?: string;
  fallbackPath?: string;
  loadingComponent?: ReactNode;
}

export default function ProtectedRoute({
  children,
  requireAuth = true,
  requireEmailVerification = false,
  requiredPlan,
  requiredFeature,
  fallbackPath = '/login',
  loadingComponent,
}: ProtectedRouteProps) {
  const { user, firebaseUser, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while loading
    if (loading) return;

    // Check authentication requirement
    if (requireAuth && !isAuthenticated) {
      // Store the intended destination
      const returnUrl = router.asPath;
      router.push(`${fallbackPath}?returnUrl=${encodeURIComponent(returnUrl)}`);
      return;
    }

    // Check email verification requirement
    if (requireEmailVerification && firebaseUser && !firebaseUser.emailVerified) {
      router.push('/verify-email');
      return;
    }

    // Check plan requirement
    if (requiredPlan && user?.plan !== requiredPlan) {
      router.push('/upgrade');
      return;
    }

    // Check feature requirement
    if (requiredFeature && user) {
      const hasFeature = user.features.some(
        feature => feature.name === requiredFeature && feature.enabled
      );
      if (!hasFeature) {
        router.push('/upgrade');
        return;
      }
    }
  }, [
    loading,
    isAuthenticated,
    user,
    firebaseUser,
    requireAuth,
    requireEmailVerification,
    requiredPlan,
    requiredFeature,
    router,
    fallbackPath,
  ]);

  // Show loading state
  if (loading) {
    if (loadingComponent) {
      return <>{loadingComponent}</>;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-soft">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  // Check all requirements before rendering children
  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  if (requireEmailVerification && firebaseUser && !firebaseUser.emailVerified) {
    return null; // Will redirect in useEffect
  }

  if (requiredPlan && user?.plan !== requiredPlan) {
    return null; // Will redirect in useEffect
  }

  if (requiredFeature && user) {
    const hasFeature = user.features.some(
      feature => feature.name === requiredFeature && feature.enabled
    );
    if (!hasFeature) {
      return null; // Will redirect in useEffect
    }
  }

  return <>{children}</>;
}

// Higher-order component version
export function withProtectedRoute<P extends object>(
  Component: React.ComponentType<P>,
  options?: Omit<ProtectedRouteProps, 'children'>
) {
  return function ProtectedComponent(props: P) {
    return (
      <ProtectedRoute {...options}>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
}

// Utility component for pages that should redirect authenticated users
interface PublicOnlyRouteProps {
  children: ReactNode;
  redirectPath?: string;
}

export function PublicOnlyRoute({ 
  children, 
  redirectPath = '/dashboard' 
}: PublicOnlyRouteProps) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push(redirectPath);
    }
  }, [loading, isAuthenticated, router, redirectPath]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-soft">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}
