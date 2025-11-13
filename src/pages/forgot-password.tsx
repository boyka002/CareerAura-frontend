import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Head from 'next/head';
import Link from 'next/link';
import { SparklesIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/hooks/useAuth';
import { PublicOnlyRoute } from '@/components/Auth/ProtectedRoute';
import { ResetPasswordFormData } from '@/types';

// Validation schema
const resetPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
});

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    try {
      await resetPassword(data.email);
      setEmailSent(true);
    } catch (error) {
      // Error is handled in the auth context
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    const email = getValues('email');
    if (email) {
      setIsLoading(true);
      try {
        await resetPassword(email);
      } catch (error) {
        // Error is handled in the auth context
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <PublicOnlyRoute>
      <Head>
        <title>Reset Password - CareerAura</title>
        <meta name="description" content="Reset your CareerAura account password." />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-bg-soft to-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          {/* Logo */}
          <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
            <SparklesIcon className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold gradient-text">CareerAura</span>
          </Link>

          {/* Back to Login */}
          <div className="mb-6">
            <Link
              href="/login"
              className="flex items-center text-sm text-primary hover:text-primary-700 font-medium"
            >
              <ArrowLeftIcon className="h-4 w-4 mr-1" />
              Back to sign in
            </Link>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-text">
              {emailSent ? 'Check your email' : 'Reset your password'}
            </h1>
            <p className="mt-2 text-muted">
              {emailSent
                ? 'We sent a password reset link to your email address.'
                : 'Enter your email address and we\'ll send you a link to reset your password.'}
            </p>
          </div>
        </div>

        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="card">
            {emailSent ? (
              <div className="text-center space-y-6">
                {/* Success Icon */}
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                  <svg className="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-text mb-2">Email sent!</h3>
                  <p className="text-muted mb-6">
                    We've sent a password reset link to <strong>{getValues('email')}</strong>.
                    Check your inbox and follow the instructions to reset your password.
                  </p>
                </div>

                {/* Actions */}
                <div className="space-y-4">
                  <button
                    onClick={handleResendEmail}
                    disabled={isLoading}
                    className="btn-outline w-full"
                  >
                    {isLoading ? (
                      <>
                        <div className="spinner mr-2"></div>
                        Resending...
                      </>
                    ) : (
                      'Resend email'
                    )}
                  </button>

                  <Link href="/login" className="btn-primary w-full block text-center">
                    Back to sign in
                  </Link>
                </div>

                <p className="text-sm text-muted">
                  Didn't receive the email? Check your spam folder or try resending.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-text mb-2">
                    Email Address
                  </label>
                  <input
                    {...register('email')}
                    type="email"
                    id="email"
                    autoComplete="email"
                    className={`input ${errors.email ? 'border-danger focus:ring-danger focus:border-danger' : ''}`}
                    placeholder="Enter your email address"
                    disabled={isLoading}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-danger">{errors.email.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <div className="spinner mr-2"></div>
                      Sending reset link...
                    </>
                  ) : (
                    'Send reset link'
                  )}
                </button>

                {/* Back to Login */}
                <div className="text-center">
                  <Link
                    href="/login"
                    className="text-sm text-primary hover:text-primary-700 font-medium"
                  >
                    Remember your password? Sign in
                  </Link>
                </div>
              </form>
            )}
          </div>

          {/* Help */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted">
              Need help?{' '}
              <Link
                href="/contact"
                className="font-medium text-primary hover:text-primary-700"
              >
                Contact Support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PublicOnlyRoute>
  );
}
