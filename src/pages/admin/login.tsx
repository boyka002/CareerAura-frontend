import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

const AdminLoginPage = () => {
  const router = useRouter();
  const { login, isAuthenticated, loading } = useAdminAuth();
  const [formState, setFormState] = useState({ username: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      const nextPath = (router.query.next as string) || '/admin';
      router.replace(nextPath);
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(formState.username.trim(), formState.password);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to login with provided credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>CareerAura Admin Login</title>
      </Head>
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
              <span className="text-2xl font-bold">CA</span>
            </div>
            <h1 className="text-2xl font-semibold text-text">Admin Console</h1>
            <p className="mt-2 text-sm text-text-muted">
              Sign in with your admin credentials to access the dashboard.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-sm font-medium text-text" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={formState.username}
                onChange={(e) => setFormState((prev) => ({ ...prev, username: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="admin@careeraura.com"
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-text" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={formState.password}
                onChange={(e) => setFormState((prev) => ({ ...prev, password: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                placeholder="Enter secure password"
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-text-muted">
            Protected area for CareerAura admins only. All activity is monitored.
          </p>
        </div>
      </div>
    </>
  );
};

(AdminLoginPage as any).getLayout = (page: React.ReactNode) => page;

export default AdminLoginPage;
