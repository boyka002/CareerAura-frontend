import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  ShareIcon, 
  LinkIcon, 
  DocumentDuplicateIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  GlobeAltIcon,
  EyeIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import { 
  FacebookShareButton,
  TwitterShareButton,
  LinkedinShareButton,
  WhatsappShareButton,
  EmailShareButton,
  FacebookIcon,
  TwitterIcon,
  LinkedinIcon,
  WhatsappIcon,
  EmailIcon
} from 'react-share';

export interface PublicPortfolioData {
  id: string;
  slug: string;
  user: {
    name: string;
    title: string;
    bio: string;
    avatar: string;
    location: string;
    email: string;
    phone?: string;
    website?: string;
    social: {
      linkedin?: string;
      github?: string;
      twitter?: string;
      instagram?: string;
    };
  };
  theme: {
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    fontFamily: string;
    layout: 'modern' | 'classic' | 'minimal' | 'creative';
  };
  sections: {
    about: boolean;
    projects: boolean;
    skills: boolean;
    experience: boolean;
    education: boolean;
    contact: boolean;
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
    ogImage?: string;
  };
  analytics: {
    views: number;
    likes: number;
    shares: number;
    lastViewed: string;
  };
  isPublic: boolean;
  customDomain?: string;
}

interface PublicPortfolioProps {
  portfolio: PublicPortfolioData;
  isOwner?: boolean;
  onShare?: (platform: string) => void;
  onLike?: () => void;
  onContact?: () => void;
}

export const PublicPortfolio: React.FC<PublicPortfolioProps> = ({
  portfolio,
  isOwner = false,
  onShare,
  onLike,
  onContact
}) => {
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const portfolioUrl = portfolio.customDomain 
    ? `https://${portfolio.customDomain}`
    : `https://careeraura.com/portfolio/${portfolio.slug}`;

  const shareTitle = `${portfolio.user.name} - ${portfolio.user.title}`;
  const shareDescription = portfolio.seo.description || portfolio.user.bio;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleShare = (platform: string) => {
    onShare?.(platform);
    setShowShareModal(false);
  };

  return (
    <div className={`min-h-screen ${portfolio.theme.backgroundColor}`}>
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <img
                src={portfolio.user.avatar}
                alt={portfolio.user.name}
                className="h-10 w-10 rounded-full"
              />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{portfolio.user.name}</h1>
                <p className="text-sm text-gray-600">{portfolio.user.title}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Analytics (for owner) */}
              {isOwner && (
                <div className="hidden sm:flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-1">
                    <EyeIcon className="h-4 w-4" />
                    <span>{portfolio.analytics.views}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <HeartIcon className="h-4 w-4" />
                    <span>{portfolio.analytics.likes}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <ShareIcon className="h-4 w-4" />
                    <span>{portfolio.analytics.shares}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                {!isOwner && (
                  <button
                    onClick={onLike}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    <HeartIcon className="h-4 w-4 mr-1" />
                    Like
                  </button>
                )}

                <button
                  onClick={() => setShowShareModal(true)}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <ShareIcon className="h-4 w-4 mr-1" />
                  Share
                </button>

                {!isOwner && (
                  <button
                    onClick={onContact}
                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <ChatBubbleLeftIcon className="h-4 w-4 mr-1" />
                    Contact
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <img
                src={portfolio.user.avatar}
                alt={portfolio.user.name}
                className="h-32 w-32 rounded-full mx-auto mb-6 border-4 border-white shadow-lg"
              />
              <h1 className="text-4xl md:text-6xl font-bold mb-4">{portfolio.user.name}</h1>
              <p className="text-xl md:text-2xl text-primary-100 mb-6">{portfolio.user.title}</p>
              <p className="text-lg text-primary-50 max-w-3xl mx-auto mb-8">{portfolio.user.bio}</p>
              
              <div className="flex items-center justify-center space-x-6 text-primary-100">
                {portfolio.user.location && (
                  <div className="flex items-center space-x-2">
                    <MapPinIcon className="h-5 w-5" />
                    <span>{portfolio.user.location}</span>
                  </div>
                )}
                {portfolio.user.website && (
                  <div className="flex items-center space-x-2">
                    <GlobeAltIcon className="h-5 w-5" />
                    <a 
                      href={portfolio.user.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Website
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Portfolio Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* This would contain the actual portfolio sections */}
        <div className="space-y-16">
          {portfolio.sections.about && (
            <section id="about">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">About Me</h2>
              <div className="bg-white rounded-lg shadow-sm p-8">
                <p className="text-gray-700 text-lg leading-relaxed">{portfolio.user.bio}</p>
              </div>
            </section>
          )}

          {portfolio.sections.projects && (
            <section id="projects">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Featured Projects</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {/* Project cards would go here */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="aspect-video bg-gray-200 rounded-lg mb-4"></div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Project Title</h3>
                  <p className="text-gray-600 mb-4">Project description goes here...</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">React</span>
                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">Node.js</span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {portfolio.sections.skills && (
            <section id="skills">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Skills & Expertise</h2>
              <div className="bg-white rounded-lg shadow-sm p-8">
                {/* Skills showcase would go here */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">⚛️</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Frontend Development</h3>
                    <p className="text-gray-600 text-sm">React, Vue.js, TypeScript</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {portfolio.sections.contact && (
            <section id="contact">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Get In Touch</h2>
              <div className="bg-white rounded-lg shadow-sm p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                        <a href={`mailto:${portfolio.user.email}`} className="text-primary-600 hover:text-primary-700">
                          {portfolio.user.email}
                        </a>
                      </div>
                      {portfolio.user.phone && (
                        <div className="flex items-center space-x-3">
                          <PhoneIcon className="h-5 w-5 text-gray-400" />
                          <a href={`tel:${portfolio.user.phone}`} className="text-primary-600 hover:text-primary-700">
                            {portfolio.user.phone}
                          </a>
                        </div>
                      )}
                      <div className="flex items-center space-x-3">
                        <MapPinIcon className="h-5 w-5 text-gray-400" />
                        <span className="text-gray-700">{portfolio.user.location}</span>
                      </div>
                    </div>

                    {/* Social Links */}
                    <div className="mt-6">
                      <h4 className="text-lg font-medium text-gray-900 mb-3">Follow Me</h4>
                      <div className="flex space-x-4">
                        {portfolio.user.social.linkedin && (
                          <a
                            href={portfolio.user.social.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                          >
                            <span className="sr-only">LinkedIn</span>
                            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                            </svg>
                          </a>
                        )}
                        {portfolio.user.social.github && (
                          <a
                            href={portfolio.user.social.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-gray-400 hover:text-gray-900 transition-colors"
                          >
                            <span className="sr-only">GitHub</span>
                            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Send a Message</h3>
                    <form className="space-y-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                          Message
                        </label>
                        <textarea
                          id="message"
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                      >
                        Send Message
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 w-full max-w-md"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Share Portfolio</h3>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            {/* Copy Link */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio URL</label>
              <div className="flex">
                <input
                  type="text"
                  value={portfolioUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md bg-gray-50 text-sm"
                />
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-primary-600 text-white rounded-r-md hover:bg-primary-700 transition-colors"
                >
                  {copiedLink ? '✓' : <DocumentDuplicateIcon className="h-4 w-4" />}
                </button>
              </div>
              {copiedLink && (
                <p className="text-sm text-green-600 mt-1">Link copied to clipboard!</p>
              )}
            </div>

            {/* Social Share Buttons */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">Share on social media</h4>
              <div className="grid grid-cols-2 gap-3">
                <LinkedinShareButton
                  url={portfolioUrl}
                  title={shareTitle}
                  summary={shareDescription}
                  onClick={() => handleShare('linkedin')}
                >
                  <div className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    <LinkedinIcon size={20} round />
                    <span className="text-sm font-medium">LinkedIn</span>
                  </div>
                </LinkedinShareButton>

                <TwitterShareButton
                  url={portfolioUrl}
                  title={shareTitle}
                  onClick={() => handleShare('twitter')}
                >
                  <div className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    <TwitterIcon size={20} round />
                    <span className="text-sm font-medium">Twitter</span>
                  </div>
                </TwitterShareButton>

                <FacebookShareButton
                  url={portfolioUrl}
                  onClick={() => handleShare('facebook')}
                >
                  <div className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    <FacebookIcon size={20} round />
                    <span className="text-sm font-medium">Facebook</span>
                  </div>
                </FacebookShareButton>

                <EmailShareButton
                  url={portfolioUrl}
                  subject={shareTitle}
                  body={shareDescription}
                  onClick={() => handleShare('email')}
                >
                  <div className="flex items-center justify-center space-x-2 p-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    <EmailIcon size={20} round />
                    <span className="text-sm font-medium">Email</span>
                  </div>
                </EmailShareButton>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
