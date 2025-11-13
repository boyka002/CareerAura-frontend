import Head from 'next/head';
import Link from 'next/link';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import {
  ArrowRightIcon,
  SparklesIcon,
  ChartBarIcon,
  UserGroupIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  CheckCircleIcon,
  StarIcon,
  ChatBubbleLeftRightIcon,
  DocumentMagnifyingGlassIcon,
  PresentationChartLineIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.8]);

  const howItWorksSteps = [
    {
      number: '1',
      title: 'Upload Your Resume',
      description: 'From job search to career growth, just upload your resume and let our AI analyze your profile.',
      icon: DocumentTextIcon
    },
    {
      number: '2',
      title: 'Get AI-Powered Insights',
      description: 'We analyze and provide personalized feedback that helps you optimize for ATS and stand out.',
      icon: SparklesIcon
    },
    {
      number: '3',
      title: 'Practice & Perfect',
      description: 'You get AI interview practice, portfolio templates, and job tracking—all in one dashboard.',
      icon: RocketLaunchIcon
    }
  ];

  const features = [
    {
      icon: DocumentMagnifyingGlassIcon,
      title: 'AI Resume Scanner',
      description: 'Upload your resume and get instant AI-powered analysis with ATS optimization, keyword suggestions, and detailed improvement recommendations.',
      color: 'from-blue-900 to-cyan-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'Interview Practice',
      description: 'Practice with role-specific AI interviews. Get real-time feedback on your answers and build confidence before the real thing.',
      color: 'from-orange-500 to-cyan-500',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    },
    {
      icon: UserGroupIcon,
      title: 'Portfolio Builder',
      description: 'Create stunning professional portfolios in minutes. Choose from beautiful templates and showcase your best work.',
      color: 'from-cyan-500 to-blue-600',
      bgColor: 'bg-cyan-50',
      textColor: 'text-cyan-700'
    },
    {
      icon: BriefcaseIcon,
      title: 'Job Application Tracker',
      description: 'Never lose track of applications. Manage your pipeline, set reminders, and get insights on your job search progress.',
      color: 'from-blue-600 to-orange-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Software Engineer at Google',
      image: 'SJ',
      content: 'CareerAura\'s AI resume analysis helped me optimize my resume for ATS. I went from 2% to 85% response rate in just 2 weeks!',
      rating: 5
    },
    {
      name: 'Michael Chen',
      role: 'Product Manager at Microsoft',
      image: 'MC',
      content: 'The interview practice feature is a game-changer. I practiced 50+ questions and felt completely prepared for my interviews.',
      rating: 5
    },
    {
      name: 'Emily Rodriguez',
      role: 'UX Designer at Apple',
      image: 'ER',
      content: 'Built my portfolio in under an hour and started getting interview calls the same week. This platform is incredible!',
      rating: 5
    }
  ];

  const pricingPlans = [
    {
      name: 'STARTER',
      price: '₹499',
      period: 'PER MONTH',
      description: 'For job seekers starting their career journey',
      features: [
        '5 Resume Scans per month',
        'Basic Interview Practice',
        '1 Portfolio Template',
        'Job Application Tracker',
        'Email Support'
      ],
      popular: false
    },
    {
      name: 'PROFESSIONAL',
      price: '₹999',
      period: 'PER MONTH',
      description: 'For professionals seeking career growth',
      features: [
        'Unlimited Resume Scans',
        'Advanced Interview Practice',
        'All Portfolio Templates',
        'Priority Job Matching',
        'Career Path Guidance',
        'Priority Support'
      ],
      popular: true
    },
    {
      name: 'ENTERPRISE',
      price: 'Custom',
      period: 'CONTACT US',
      description: 'For teams and organizations',
      features: [
        'Everything in Professional',
        'Team Management',
        'Custom Branding',
        'API Access',
        'Dedicated Account Manager',
        '24/7 Premium Support'
      ],
      popular: false
    }
  ];

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <>
      <Head>
        <title>CareerAura - AI-Powered Career Platform</title>
        <meta
          name="description"
          content="Transform your career with AI-powered resume analysis, interview practice, and portfolio building. Get personalized feedback and land your dream job."
        />
      </Head>

      <div className="min-h-screen bg-black text-white overflow-hidden">
        {/* Header */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-lg border-b border-gray-800"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <Link href="/" className="flex items-center space-x-2 group">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-10 h-10 bg-gradient-to-br from-blue-900 via-cyan-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30"
                >
                  <SparklesIcon className="h-6 w-6 text-white" />
                </motion.div>
                <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">CareerAura</span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center space-x-1">
                <Link href="#how-it-works" className="px-4 py-2 text-gray-300 hover:text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
                  How it works
                </Link>
                <Link href="#features" className="px-4 py-2 text-gray-300 hover:text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
                  Features
                </Link>
                <Link href="#testimonials" className="px-4 py-2 text-gray-300 hover:text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
                  Testimonials
                </Link>
                <Link href="#pricing" className="px-4 py-2 text-gray-300 hover:text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
                  Pricing
                </Link>
                <Link href="/login">
                  <button className="ml-2 px-4 py-2 text-white hover:bg-gray-800 rounded-lg transition-colors">
                    Sign In
                  </button>
                </Link>
                <Link href="/signup">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="ml-2 px-6 py-2 bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                  >
                    Get Started
                  </motion.button>
                </Link>
              </nav>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-300 hover:text-white"
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-gray-800 bg-black"
            >
              <div className="px-4 py-4 space-y-2">
                <Link href="#how-it-works" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">
                  How it works
                </Link>
                <Link href="#features" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">
                  Features
                </Link>
                <Link href="#testimonials" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">
                  Testimonials
                </Link>
                <Link href="#pricing" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">
                  Pricing
                </Link>
                <Link href="/login" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg">
                  Sign In
                </Link>
                <Link href="/signup" className="block px-4 py-2 bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white font-semibold rounded-lg text-center">
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </motion.header>

        {/* Hero Section */}
        <main className="pt-16">
          <motion.section
            ref={heroRef}
            className="relative min-h-screen flex items-center justify-center overflow-hidden"
          >
            {/* Animated background gradient orbs */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-orange-500/20 to-transparent rounded-full blur-3xl"
            />
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                rotate: [0, -90, 0],
              }}
              transition={{
                duration: 25,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute bottom-0 left-0 w-[700px] h-[700px] bg-gradient-to-tr from-cyan-500/20 via-blue-900/20 to-transparent rounded-full blur-3xl"
            />

            <motion.div
              style={{ opacity, scale }}
              className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center"
            >
              {/* Testimonial Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-3 px-4 py-2 bg-gray-900 border border-gray-800 rounded-full mb-8"
              >
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-xs font-bold text-black">S</div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-xs font-bold text-white">M</div>
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">E</div>
                </div>
                <span className="text-sm text-gray-300">"Landed my dream job in 2 weeks!"</span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-5xl sm:text-6xl lg:text-8xl font-bold mb-6 leading-tight text-white"
              >
                Accelerate,
                <br />
                <span className="bg-gradient-to-r from-orange-500 via-cyan-400 to-blue-600 bg-clip-text text-transparent">
                  Optimize, Scale
                </span>
                <br />
                Your Career
              </motion.h1>

              {/* Subheading */}
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="text-xl sm:text-2xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed"
              >
                AI-powered resume analysis, interview practice, and career tools
                <br className="hidden sm:block" />
                designed to help you land your dream job faster.
              </motion.p>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
              >
                <Link href="/signup">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white font-bold text-lg rounded-xl hover:shadow-2xl hover:shadow-cyan-500/50 transition-all flex items-center gap-2"
                  >
                    Get Started Free
                    <ArrowRightIcon className="w-5 h-5" />
                  </motion.button>
                </Link>
              </motion.div>

              {/* Trusted by section */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="text-gray-500 text-sm"
              >
                <p className="mb-4">Trusted by 50,000+ job seekers & professionals</p>
              </motion.div>
            </motion.div>
          </motion.section>

          {/* How it works Section */}
          <section id="how-it-works" className="py-24 bg-black relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className="text-center mb-16"
              >
                <motion.span variants={fadeInUp} className="inline-block px-4 py-2 bg-gray-900 border border-cyan-500/30 text-cyan-400 rounded-full text-sm font-semibold mb-4 uppercase tracking-wider">
                  Process
                </motion.span>
                <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-white">
                  How it works
                </motion.h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {howItWorksSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.2 }}
                      className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 border border-gray-700 hover:border-emerald-500/50 transition-all group"
                    >
                      {/* Step number */}
                      <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 via-cyan-500 to-blue-600 rounded-2xl mb-6 text-white font-bold text-2xl shadow-lg shadow-cyan-500/30">
                        {step.number}
                      </div>

                      {/* Icon decoration */}
                      <div className="absolute top-8 right-8 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Icon className="w-24 h-24" />
                      </div>

                      {/* Content */}
                      <h3 className="text-2xl font-bold mb-4 text-white">
                        {step.title}
                      </h3>
                      <p className="text-gray-400 leading-relaxed">
                        {step.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" className="py-24 bg-black relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className="text-center mb-16"
              >
                <motion.span variants={fadeInUp} className="inline-block px-4 py-2 bg-gray-900 border border-cyan-500/30 text-cyan-400 rounded-full text-sm font-semibold mb-4 uppercase tracking-wider">
                  Features
                </motion.span>
                <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-white">
                  What We Offer
                </motion.h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      whileHover={{ scale: 1.02 }}
                      className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 border border-gray-700 hover:border-emerald-500/50 transition-all group overflow-hidden"
                    >
                      {/* Gradient overlay on hover */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity`} />

                      {/* Icon */}
                      <div className={`relative w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-6`}>
                        <Icon className="h-8 w-8 text-white" />
                      </div>

                      {/* Content */}
                      <h3 className="relative text-2xl font-bold mb-3 text-white">
                        {feature.title}
                      </h3>
                      <p className="relative text-gray-400 leading-relaxed mb-4">
                        {feature.description}
                      </p>

                      {/* Decorative element */}
                      <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-tl-full" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Testimonials Section */}
          <section id="testimonials" className="py-24 bg-black relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className="text-center mb-16"
              >
                <motion.span variants={fadeInUp} className="inline-block px-4 py-2 bg-gray-900 border border-cyan-500/30 text-cyan-400 rounded-full text-sm font-semibold mb-4 uppercase tracking-wider">
                  Testimonials
                </motion.span>
                <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-white">
                  What Our Users Say
                </motion.h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((testimonial, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 border border-gray-700 hover:border-emerald-500/50 transition-all"
                  >
                    {/* Rating */}
                    <div className="flex items-center mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <StarIcon key={i} className="h-5 w-5 text-orange-400 fill-orange-400" />
                      ))}
                    </div>

                    {/* Content */}
                    <p className="text-gray-300 mb-6 leading-relaxed text-lg">
                      "{testimonial.content}"
                    </p>

                    {/* Author */}
                    <div className="flex items-center pt-4 border-t border-gray-700">
                      <div className="w-12 h-12 bg-gradient-to-br from-orange-500 via-cyan-500 to-blue-600 rounded-full flex items-center justify-center mr-4 shadow-lg shadow-cyan-500/30">
                        <span className="text-white font-bold">{testimonial.image}</span>
                      </div>
                      <div>
                        <p className="font-bold text-white">{testimonial.name}</p>
                        <p className="text-sm text-gray-400">{testimonial.role}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Pricing Section */}
          <section id="pricing" className="py-24 bg-black relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={staggerContainer}
                className="text-center mb-16"
              >
                <motion.span variants={fadeInUp} className="inline-block px-4 py-2 bg-gray-900 border border-cyan-500/30 text-cyan-400 rounded-full text-sm font-semibold mb-4 uppercase tracking-wider">
                  Pricing
                </motion.span>
                <motion.h2 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-white">
                  Our Subscriptions
                </motion.h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {pricingPlans.map((plan, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className={`relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 border ${
                      plan.popular ? 'border-cyan-500' : 'border-gray-700'
                    } hover:border-cyan-500/50 transition-all`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg shadow-cyan-500/30">
                          Most Popular
                        </span>
                      </div>
                    )}

                    {/* Decorative orb */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/20 to-transparent rounded-bl-full" />

                    <div className="relative">
                      <h3 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-wider">
                        {plan.name}
                      </h3>
                      <div className="mb-4">
                        <span className="text-5xl font-bold text-white">{plan.price}</span>
                        <span className="text-gray-400 ml-2 text-sm uppercase">{plan.period}</span>
                      </div>
                      <p className="text-gray-400 mb-6">{plan.description}</p>

                      <ul className="space-y-3 mb-8">
                        {plan.features.map((feature, idx) => (
                          <li key={idx} className="flex items-start text-gray-300">
                            <CheckCircleIcon className="w-5 h-5 text-cyan-400 mr-3 flex-shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <Link href="/signup">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full py-3 rounded-xl font-semibold transition-all ${
                            plan.popular
                              ? 'bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/50'
                              : 'bg-gray-800 text-white hover:bg-gray-700'
                          }`}
                        >
                          Get Started
                        </motion.button>
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="relative py-24 overflow-hidden bg-black">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-orange-500/30 via-cyan-500/20 to-transparent rounded-full blur-3xl"
            />

            <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                  Ready to Transform
                  <br />
                  <span className="bg-gradient-to-r from-orange-500 via-cyan-400 to-blue-600 bg-clip-text text-transparent">
                    Your Career?
                  </span>
                </h2>
                <p className="text-xl text-gray-400 mb-10 leading-relaxed max-w-2xl mx-auto">
                  Join 50,000+ professionals who have accelerated their careers with CareerAura.
                  Start your journey today.
                </p>

                <Link href="/signup">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-gradient-to-r from-orange-500 via-cyan-500 to-blue-600 text-white font-bold text-lg rounded-xl hover:shadow-2xl hover:shadow-cyan-500/50 transition-all inline-flex items-center gap-2"
                  >
                    Get Started Free
                    <ArrowRightIcon className="w-5 h-5" />
                  </motion.button>
                </Link>

                <p className="mt-6 text-gray-500 text-sm">No credit card required • Free forever plan</p>
              </motion.div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-black border-t border-gray-800 text-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              {/* Brand */}
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center space-x-2 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-900 via-cyan-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                    <SparklesIcon className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">CareerAura</span>
                </div>
                <p className="text-gray-400 mb-6 max-w-md">
                  Transform your career with AI-powered tools. Get personalized resume analysis,
                  interview practice, and career guidance to land your dream job.
                </p>
                <div className="flex items-center space-x-4">
                  <motion.a
                    whileHover={{ scale: 1.1 }}
                    href="#"
                    className="w-10 h-10 bg-gray-900 hover:bg-gray-800 rounded-lg flex items-center justify-center transition-colors border border-gray-800"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.1 }}
                    href="#"
                    className="w-10 h-10 bg-gray-900 hover:bg-gray-800 rounded-lg flex items-center justify-center transition-colors border border-gray-800"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                  </motion.a>
                  <motion.a
                    whileHover={{ scale: 1.1 }}
                    href="#"
                    className="w-10 h-10 bg-gray-900 hover:bg-gray-800 rounded-lg flex items-center justify-center transition-colors border border-gray-800"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  </motion.a>
                </div>
              </div>

              {/* Product */}
              <div>
                <h3 className="font-bold text-lg mb-4">Product</h3>
                <ul className="space-y-3">
                  <li><Link href="/resume-scanner" className="text-gray-400 hover:text-cyan-400 transition-colors">Resume Scanner</Link></li>
                  <li><Link href="/interviews" className="text-gray-400 hover:text-cyan-400 transition-colors">Interview Practice</Link></li>
                  <li><Link href="/portfolio" className="text-gray-400 hover:text-cyan-400 transition-colors">Portfolio Builder</Link></li>
                  <li><Link href="/jobs" className="text-gray-400 hover:text-cyan-400 transition-colors">Job Tracker</Link></li>
                  <li><Link href="/billing" className="text-gray-400 hover:text-cyan-400 transition-colors">Pricing</Link></li>
                </ul>
              </div>

              {/* Company */}
              <div>
                <h3 className="font-bold text-lg mb-4">Company</h3>
                <ul className="space-y-3">
                  <li><Link href="#how-it-works" className="text-gray-400 hover:text-cyan-400 transition-colors">How it works</Link></li>
                  <li><Link href="#features" className="text-gray-400 hover:text-cyan-400 transition-colors">Features</Link></li>
                  <li><Link href="#testimonials" className="text-gray-400 hover:text-cyan-400 transition-colors">Testimonials</Link></li>
                  <li><Link href="#pricing" className="text-gray-400 hover:text-cyan-400 transition-colors">Pricing</Link></li>
                </ul>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-gray-800 pt-8">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <p className="text-gray-500 text-sm">
                  © 2025 CareerAura. All rights reserved.
                </p>
                <p className="text-gray-500 text-sm mt-4 md:mt-0 flex items-center gap-2">
                  Made with <span className="text-red-500">❤️</span> for job seekers worldwide
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
