import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProtectedRoute, { PublicOnlyRoute } from '@/components/Auth/ProtectedRoute';
import LoginForm from '@/components/Auth/LoginForm';
import ForgotPasswordPage from '@/pages/forgot-password';

// Mock useAuth so we can control auth state and methods per test
const mockUseAuth = jest.fn();
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

// Access the mocked Next router
const nextRouter = require('next/router');

describe('Authentication and Authorization flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('ProtectedRoute redirects unauthenticated users to /login with returnUrl', async () => {
    const router = nextRouter.useRouter();
    const pushMock = router.push as jest.Mock;
    pushMock.mockClear();

    mockUseAuth.mockReturnValue({
      user: null,
      firebaseUser: null,
      loading: false,
      isAuthenticated: false,
    });

    const { container } = render(
      <ProtectedRoute>
        <div>Secret</div>
      </ProtectedRoute>
    );

    // Should not render children and should navigate (effect is async)
    expect(container).toBeEmptyDOMElement();
    await waitFor(() => expect(pushMock).toHaveBeenCalled());
    // Default mocked asPath is "/test" from jest.setup
    expect(pushMock.mock.calls[0][0]).toContain('/login?returnUrl=');
  });

  test('ProtectedRoute renders children when authenticated', () => {
    const router = nextRouter.useRouter();
    const pushMock = router.push as jest.Mock;
    pushMock.mockClear();

    mockUseAuth.mockReturnValue({
      user: { id: '1', email: 'u@x.com', displayName: 'User', resumeCredits: 0, interviewCredits: 0, plan: 'free', features: [], createdAt: '', lastActive: '' },
      firebaseUser: {},
      loading: false,
      isAuthenticated: true,
    });

    render(
      <ProtectedRoute>
        <div>Secret</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Secret')).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  test('PublicOnlyRoute redirects authenticated users to /dashboard', async () => {
    const router = nextRouter.useRouter();
    const pushMock = router.push as jest.Mock;
    pushMock.mockClear();

    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      loading: false,
    });

    const { container } = render(
      <PublicOnlyRoute>
        <div>Public page</div>
      </PublicOnlyRoute>
    );

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/dashboard'));
    expect(container).toBeEmptyDOMElement();
  });

  test('LoginForm calls login and onSuccess on valid submit', async () => {
    const loginMock = jest.fn().mockResolvedValue({});
    mockUseAuth.mockReturnValue({
      login: loginMock,
      loginWithGoogle: jest.fn(),
    });

    const onSuccess = jest.fn();
    render(<LoginForm onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => expect(loginMock).toHaveBeenCalledWith('test@example.com', 'secret123'));
    expect(onSuccess).toHaveBeenCalled();
  });

  test('ForgotPassword submits and shows success state', async () => {
    const resetPasswordMock = jest.fn().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue({
      resetPassword: resetPasswordMock,
      // PublicOnlyRoute needs these
      isAuthenticated: false,
      loading: false,
    });

    render(<ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText(/email address/i), { target: { value: 'reset@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() => expect(resetPasswordMock).toHaveBeenCalledWith('reset@example.com'));
    // After success, the page should show the confirmation copy
    expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
  });
});
