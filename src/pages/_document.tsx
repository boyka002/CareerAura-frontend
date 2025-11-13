import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en" className="scroll-smooth">
      <Head>
        {/* Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Fira+Code:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        
        {/* Favicon */}
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        
        {/* Theme color for mobile browsers */}
        <meta name="theme-color" content="#0f62fe" />
        <meta name="msapplication-TileColor" content="#0f62fe" />

        {/* Mobile app meta tags */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        
        {/* DNS prefetch for external resources */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <link rel="dns-prefetch" href="//firebasestorage.googleapis.com" />
        
        {/* Security headers via meta tags */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
        
        {/* Analytics - will be added later if needed */}
        {process.env.NEXT_PUBLIC_ANALYTICS_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_ANALYTICS_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_ANALYTICS_ID}', {
                    page_title: document.title,
                    page_location: window.location.href,
                  });
                `,
              }}
            />
          </>
        )}
        
        {/* Sentry error tracking - will be added later if needed */}
        {process.env.NEXT_PUBLIC_SENTRY_DSN && (
          <script
            dangerouslySetInnerHTML={{
              __html: `
                window.SENTRY_DSN = '${process.env.NEXT_PUBLIC_SENTRY_DSN}';
              `,
            }}
          />
        )}
      </Head>
      <body className="antialiased">
        {/* Loading screen - hidden by default, shown via CSS/JS if needed */}
        <div id="loading-screen" className="fixed inset-0 z-50 hidden bg-white">
          <div className="flex items-center justify-center min-h-screen">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-muted">Loading CareerAura...</p>
            </div>
          </div>
        </div>
        
        <Main />
        <NextScript />
        
        {/* No-script fallback */}
        <noscript>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
            <div className="max-w-md p-8 text-center">
              <h1 className="text-2xl font-bold text-text mb-4">JavaScript Required</h1>
              <p className="text-muted">
                CareerAura requires JavaScript to function properly. 
                Please enable JavaScript in your browser settings and reload the page.
              </p>
            </div>
          </div>
        </noscript>
        
        {/* Service Worker registration - for future PWA support */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator && typeof window !== 'undefined') {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js')
                    .then(function(registration) {
                      console.log('SW registered: ', registration);
                    })
                    .catch(function(registrationError) {
                      console.log('SW registration failed: ', registrationError);
                    });
                });
              }
            `,
          }}
        />
      </body>
    </Html>
  );
}
