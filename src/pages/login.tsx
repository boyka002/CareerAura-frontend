import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  SparklesIcon,
  CheckCircleIcon,
  ChartBarIcon,
  UserGroupIcon,
  BriefcaseIcon
} from '@heroicons/react/24/outline';
import LoginForm from '@/components/Auth/LoginForm';
import { PublicOnlyRoute } from '@/components/Auth/ProtectedRoute';


export default function LoginPage() {
  const router = useRouter();
  const { returnUrl } = router.query;

  const handleLoginSuccess = () => {
    // Redirect to the intended page or dashboard
    const redirectPath = typeof returnUrl === 'string' ? returnUrl : '/dashboard';
    router.push(redirectPath);
  };

  const benefits = [
    {
      icon: ChartBarIcon,
      title: 'AI Resume Analysis',
      description: 'Get instant feedback and improve your resume with AI-powered insights'
    },
    {
      icon: UserGroupIcon,
      title: 'Interview Practice',
      description: 'Practice with AI mock interviews and boost your confidence'
    },
    {
      icon: BriefcaseIcon,
      title: 'Job Tracking',
      description: 'Manage all your applications in one organized dashboard'
    }
  ];

  return (
    <PublicOnlyRoute>
      <Head>
        <title>Sign In - CareerAura</title>
        <meta name="description" content="Sign in to your CareerAura account to access AI-powered career guidance tools." />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex">
        {/* Left Side - Form */}
        <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
          <div className="mx-auto w-full max-w-md">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2 mb-8 group">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-900 via-cyan-500 to-orange-500 rounded-xl flex items-center justify-center transform group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/30">
                <SparklesIcon className="h-7 w-7 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">CareerAura</span>
            </Link>

            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-extrabold text-text mb-3">Welcome back!</h1>
              <p className="text-lg text-text-light">
                Sign in to continue your career journey
              </p>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
              <LoginForm onSuccess={handleLoginSuccess} />
            </div>



            {/* Additional Links */}
            <div className="mt-6 text-center">
              <p className="text-sm text-text-light">
                Need help?{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                >
                  Contact Support
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Benefits */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-900 via-orange-600 to-cyan-600 relative overflow-hidden">
          <div className="absolute inset-0 pattern-dots opacity-10"></div>

          <div className="relative flex flex-col justify-center px-12 xl:px-20 py-12 text-white">
            <div className="max-w-lg">
              {/* Badge */}
              <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-8">
                <CheckCircleIcon className="h-5 w-5 mr-2" />
                <span className="text-sm font-semibold">Trusted by 50,000+ professionals</span>
              </div>

              <h2 className="text-4xl font-extrabold mb-6 leading-tight">
                Your AI-Powered Career Companion
              </h2>
              <p className="text-xl text-white/90 mb-12 leading-relaxed">
                Join thousands of professionals who have transformed their careers with our intelligent platform.
              </p>

              {/* Benefits List */}
              <div className="space-y-6">
                {benefits.map((benefit, index) => {
                  const Icon = benefit.icon;
                  return (
                    <div key={index} className="flex items-start group">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mr-4 flex-shrink-0 group-hover:scale-110 transition-transform">
                        <Icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-1">{benefit.title}</h3>
                        <p className="text-white/80 leading-relaxed">{benefit.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-white/20">
                <div>
                  <div className="text-3xl font-bold mb-1">95%</div>
                  <div className="text-sm text-white/80">Success Rate</div>
                </div>
                <div>
                  <div className="text-3xl font-bold mb-1">50K+</div>
                  <div className="text-sm text-white/80">Active Users</div>
                </div>
                <div>
                  <div className="text-3xl font-bold mb-1">4.9/5</div>
                  <div className="text-sm text-white/80">User Rating</div>
                </div>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        </div>
      </div>
    </PublicOnlyRoute>
  );
}
