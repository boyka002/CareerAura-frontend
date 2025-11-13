import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import {
  SparklesIcon,
  CheckCircleIcon,
  RocketLaunchIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import SignupForm from '@/components/Auth/SignupForm';
import { PublicOnlyRoute } from '@/components/Auth/ProtectedRoute';

export default function SignupPage() {
  const router = useRouter();

  const handleSignupSuccess = () => {
    // Redirect to dashboard after successful signup
    router.push('/dashboard');
  };

  const features = [
    {
      text: 'AI-powered resume analysis with instant feedback',
      highlight: true
    },
    {
      text: 'Unlimited mock interview practice sessions',
      highlight: true
    },
    {
      text: 'Professional portfolio builder with 50+ templates',
      highlight: false
    },
    {
      text: 'Smart job application tracker and reminders',
      highlight: false
    },
    {
      text: 'Personalized career insights and recommendations',
      highlight: false
    },
    {
      text: 'Free forever plan with premium upgrades',
      highlight: true
    },
  ];

  const testimonial = {
    name: 'Sarah Johnson',
    role: 'Software Engineer at Google',
    image: 'SJ',
    content: 'CareerAura helped me improve my resume and land my dream job at a top tech company. The AI feedback was incredibly detailed and actionable!',
    rating: 5
  };

  return (
    <PublicOnlyRoute>
      <Head>
        <title>Sign Up - CareerAura</title>
        <meta name="description" content="Create your CareerAura account and start your AI-powered career journey today." />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
        <div className="flex flex-col lg:flex-row">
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
                <div className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-semibold mb-4">
                  <RocketLaunchIcon className="h-4 w-4 mr-2" />
                  Start your journey
                </div>
                <h1 className="text-4xl font-extrabold text-text mb-3">Create your account</h1>
                <p className="text-lg text-text-light">
                  Join 50,000+ professionals transforming their careers with AI
                </p>
              </div>

              {/* Form Card */}
              <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
                <SignupForm onSuccess={handleSignupSuccess} />
              </div>

              {/* Additional Links */}
              <div className="mt-6 text-center">
                <p className="text-sm text-text-light">
                  By signing up, you agree to our{' '}
                  <Link
                    href="/terms"
                    className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link
                    href="/privacy"
                    className="font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Right Side - Features */}
          <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-900 via-orange-600 to-cyan-600 relative overflow-hidden">
            <div className="absolute inset-0 pattern-dots opacity-10"></div>

            <div className="relative flex flex-col justify-center px-12 xl:px-20 py-12 text-white">
              <div className="max-w-lg">
                {/* Badge */}
                <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-8">
                  <CheckCircleIcon className="h-5 w-5 mr-2" />
                  <span className="text-sm font-semibold">Free to start, upgrade anytime</span>
                </div>

                <h2 className="text-4xl font-extrabold mb-6 leading-tight">
                  Transform Your Career with AI-Powered Tools
                </h2>
                <p className="text-xl text-white/90 mb-10 leading-relaxed">
                  Get personalized insights, practice interviews, and build stunning portfolios
                  that help you land your dream job faster.
                </p>

                {/* Features List */}
                <div className="space-y-4 mb-12">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-start group">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-0.5 ${
                        feature.highlight ? 'bg-cyan-400' : 'bg-white/30'
                      }`}>
                        <CheckCircleIcon className={`h-4 w-4 ${
                          feature.highlight ? 'text-cyan-900' : 'text-white'
                        }`} />
                      </div>
                      <span className={`leading-relaxed ${
                        feature.highlight ? 'font-semibold' : 'text-white/90'
                      }`}>
                        {feature.text}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Testimonial */}
                <div className="p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                  {/* Rating */}
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <StarIcon key={i} className="h-5 w-5 text-amber-300 fill-amber-300" />
                    ))}
                  </div>

                  <blockquote className="text-white/95 mb-6 leading-relaxed italic">
                    "{testimonial.content}"
                  </blockquote>

                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mr-4">
                      <span className="text-white font-bold text-lg">{testimonial.image}</span>
                    </div>
                    <div>
                      <p className="text-white font-bold">{testimonial.name}</p>
                      <p className="text-white/80 text-sm">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
          </div>
        </div>
      </div>
    </PublicOnlyRoute>
  );
}
