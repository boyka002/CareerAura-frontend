import type { AppProps, NextPage } from 'next/app';
import type { ReactElement, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';
import Head from 'next/head';

// Styles
import '@/styles/globals.css';

// Providers
import { AuthProvider } from '@/contexts/AuthContext';
import { AppDataProvider } from '@/contexts/AppDataContext';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';
import { NotificationProvider } from '@/components/Common/NotificationSystem';
import { ErrorProvider } from '@/contexts/ErrorContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import ErrorBoundary from '@/components/Common/ErrorBoundary';

// Layout
import { MainLayout } from '@/components/Layout/MainLayout';

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

// Create a client
const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: 3,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  // Create a new QueryClient instance for each page load
  // This ensures that data is not shared between different users
  const [queryClient] = useState(() => createQueryClient());
  const getLayout =
    Component.getLayout ??
    ((page: ReactElement) => (
      <MainLayout>
        {page}
      </MainLayout>
    ));

  return (
    <>
      <Head>
        <title>CareerAura - AI-Powered Career Guidance</title>
        <meta name="description" content="Transform your career with AI-powered resume analysis, interview practice, and portfolio building." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://careeraura.in/" />
        <meta property="og:title" content="CareerAura - AI-Powered Career Guidance" />
        <meta property="og:description" content="Transform your career with AI-powered resume analysis, interview practice, and portfolio building." />
        <meta property="og:image" content="/og-image.jpg" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://careeraura.in/" />
        <meta property="twitter:title" content="CareerAura - AI-Powered Career Guidance" />
        <meta property="twitter:description" content="Transform your career with AI-powered resume analysis, interview practice, and portfolio building." />
        <meta property="twitter:image" content="/og-image.jpg" />

        {/* Additional meta tags */}
        <meta name="theme-color" content="#0f62fe" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="CareerAura" />
        
        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://firebasestorage.googleapis.com" />
      </Head>

      <ErrorBoundary>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <ErrorProvider>
              <AuthProvider>
                <AppDataProvider>
                  <NotificationProvider>
                    <AdminAuthProvider>
                      {getLayout(<Component {...pageProps} />)}
                    </AdminAuthProvider>
                  </NotificationProvider>
                </AppDataProvider>
              </AuthProvider>
            </ErrorProvider>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#ffffff',
              color: '#0b1220',
              border: '1px solid #e5e7eb',
              borderRadius: '0.75rem',
              boxShadow: '0 4px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: {
                primary: '#16a34a',
                secondary: '#ffffff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
            loading: {
              iconTheme: {
                primary: '#0f62fe',
                secondary: '#ffffff',
              },
            },
          }}
        />

        {/* React Query Devtools - only in development */}
        {process.env.NODE_ENV === 'development' && (
          <ReactQueryDevtools
            initialIsOpen={false}
            position="bottom-right"
            buttonPosition="bottom-right"
          />
        )}
          </QueryClientProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </>
  );
}

// Error boundary for the entire app
App.getInitialProps = async (appContext) => {
  // This runs on both server and client
  // You can add global error handling here if needed
  
  return {
    pageProps: {},
  };
};
