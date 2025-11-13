import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  SwatchIcon,
  PaintBrushIcon,
  EyeIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ViewColumnsIcon,
  PhotoIcon,
  DocumentTextIcon,
  CogIcon
} from '@heroicons/react/24/outline';

export interface PortfolioTheme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  layout: 'modern' | 'classic' | 'minimal' | 'creative';
  preview: string;
}

export interface PortfolioCustomization {
  theme: PortfolioTheme;
  layout: {
    showHeader: boolean;
    showFooter: boolean;
    showSidebar: boolean;
    headerStyle: 'fixed' | 'static' | 'transparent';
    navigationStyle: 'horizontal' | 'vertical' | 'hamburger';
  };
  sections: {
    hero: { enabled: boolean; style: 'full' | 'compact' | 'split' };
    about: { enabled: boolean; style: 'text' | 'cards' | 'timeline' };
    projects: { enabled: boolean; style: 'grid' | 'masonry' | 'carousel' };
    skills: { enabled: boolean; style: 'bars' | 'circles' | 'tags' };
    experience: { enabled: boolean; style: 'timeline' | 'cards' | 'list' };
    education: { enabled: boolean; style: 'timeline' | 'cards' | 'list' };
    contact: { enabled: boolean; style: 'form' | 'info' | 'both' };
  };
  branding: {
    logo?: string;
    favicon?: string;
    customCSS?: string;
    socialLinks: {
      linkedin?: string;
      github?: string;
      twitter?: string;
      instagram?: string;
      website?: string;
    };
  };
}

const defaultThemes: PortfolioTheme[] = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'Clean, contemporary design with bold typography',
    colors: {
      primary: '#0f62fe',
      secondary: '#7c4dff',
      accent: '#00d4aa',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#1f2937',
      textSecondary: '#6b7280'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter'
    },
    layout: 'modern',
    preview: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop'
  },
  {
    id: 'classic',
    name: 'Classic Elegance',
    description: 'Timeless design with serif typography and warm colors',
    colors: {
      primary: '#8b5a3c',
      secondary: '#d4a574',
      accent: '#f4e4c1',
      background: '#fefefe',
      surface: '#f9f7f4',
      text: '#2d1810',
      textSecondary: '#6b5b4f'
    },
    fonts: {
      heading: 'Playfair Display',
      body: 'Source Sans Pro'
    },
    layout: 'classic',
    preview: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop'
  },
  {
    id: 'minimal',
    name: 'Minimal Clean',
    description: 'Minimalist approach with plenty of white space',
    colors: {
      primary: '#000000',
      secondary: '#666666',
      accent: '#ff6b6b',
      background: '#ffffff',
      surface: '#fafafa',
      text: '#000000',
      textSecondary: '#666666'
    },
    fonts: {
      heading: 'Helvetica Neue',
      body: 'Helvetica Neue'
    },
    layout: 'minimal',
    preview: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=400&h=300&fit=crop'
  },
  {
    id: 'creative',
    name: 'Creative Bold',
    description: 'Vibrant colors and creative layouts for artistic portfolios',
    colors: {
      primary: '#ff6b35',
      secondary: '#f7931e',
      accent: '#ffd23f',
      background: '#1a1a2e',
      surface: '#16213e',
      text: '#ffffff',
      textSecondary: '#a0a0a0'
    },
    fonts: {
      heading: 'Montserrat',
      body: 'Open Sans'
    },
    layout: 'creative',
    preview: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=400&h=300&fit=crop'
  }
];

interface PortfolioCustomizationProps {
  customization: PortfolioCustomization;
  onCustomizationChange: (customization: PortfolioCustomization) => void;
  onPreview: () => void;
  onSave: () => void;
}

export const PortfolioCustomization: React.FC<PortfolioCustomizationProps> = ({
  customization,
  onCustomizationChange,
  onPreview,
  onSave
}) => {
  const [activeTab, setActiveTab] = useState<'theme' | 'layout' | 'sections' | 'branding'>('theme');

  const updateCustomization = (updates: Partial<PortfolioCustomization>) => {
    onCustomizationChange({ ...customization, ...updates });
  };

  const updateTheme = (theme: PortfolioTheme) => {
    updateCustomization({ theme });
  };

  const updateLayout = (layoutUpdates: Partial<PortfolioCustomization['layout']>) => {
    updateCustomization({
      layout: { ...customization.layout, ...layoutUpdates }
    });
  };

  const updateSection = (sectionName: keyof PortfolioCustomization['sections'], updates: any) => {
    updateCustomization({
      sections: {
        ...customization.sections,
        [sectionName]: { ...customization.sections[sectionName], ...updates }
      }
    });
  };

  const updateBranding = (brandingUpdates: Partial<PortfolioCustomization['branding']>) => {
    updateCustomization({
      branding: { ...customization.branding, ...brandingUpdates }
    });
  };

  const tabs = [
    { id: 'theme', name: 'Theme', icon: SwatchIcon, description: 'Colors and typography' },
    { id: 'layout', name: 'Layout', icon: Squares2X2Icon, description: 'Structure and navigation' },
    { id: 'sections', name: 'Sections', icon: ViewColumnsIcon, description: 'Content organization' },
    { id: 'branding', name: 'Branding', icon: PaintBrushIcon, description: 'Logo and identity' }
  ];

  const ThemeSelector: React.FC = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose a Theme</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {defaultThemes.map((theme) => (
            <motion.div
              key={theme.id}
              whileHover={{ scale: 1.02 }}
              className={`relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${
                customization.theme.id === theme.id
                  ? 'border-primary-500 ring-2 ring-primary-200'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => updateTheme(theme)}
            >
              <div className="aspect-video relative">
                <img
                  src={theme.preview}
                  alt={theme.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h4 className="font-semibold">{theme.name}</h4>
                  <p className="text-sm opacity-90">{theme.description}</p>
                </div>
              </div>
              
              <div className="p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <span className="text-sm font-medium text-gray-700">Color Palette:</span>
                </div>
                <div className="flex space-x-2">
                  {Object.entries(theme.colors).slice(0, 4).map(([key, color]) => (
                    <div
                      key={key}
                      className="w-6 h-6 rounded-full border border-gray-300"
                      style={{ backgroundColor: color }}
                      title={key}
                    />
                  ))}
                </div>
              </div>

              {customization.theme.id === theme.id && (
                <div className="absolute top-2 right-2 bg-primary-600 text-white p-1 rounded-full">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Custom Colors</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(customization.theme.colors).map(([key, color]) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-2 capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => updateTheme({
                    ...customization.theme,
                    colors: { ...customization.theme.colors, [key]: e.target.value }
                  })}
                  className="w-12 h-8 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => updateTheme({
                    ...customization.theme,
                    colors: { ...customization.theme.colors, [key]: e.target.value }
                  })}
                  className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const LayoutSettings: React.FC = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Layout Options</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show Header</label>
              <p className="text-sm text-gray-500">Display header with navigation</p>
            </div>
            <input
              type="checkbox"
              checked={customization.layout.showHeader}
              onChange={(e) => updateLayout({ showHeader: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show Footer</label>
              <p className="text-sm text-gray-500">Display footer with additional links</p>
            </div>
            <input
              type="checkbox"
              checked={customization.layout.showFooter}
              onChange={(e) => updateLayout({ showFooter: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">Show Sidebar</label>
              <p className="text-sm text-gray-500">Display sidebar navigation</p>
            </div>
            <input
              type="checkbox"
              checked={customization.layout.showSidebar}
              onChange={(e) => updateLayout({ showSidebar: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Header Style</h4>
        <div className="grid grid-cols-3 gap-3">
          {['fixed', 'static', 'transparent'].map((style) => (
            <button
              key={style}
              onClick={() => updateLayout({ headerStyle: style as any })}
              className={`p-3 text-sm font-medium rounded-lg border transition-colors capitalize ${
                customization.layout.headerStyle === style
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Navigation Style</h4>
        <div className="grid grid-cols-3 gap-3">
          {['horizontal', 'vertical', 'hamburger'].map((style) => (
            <button
              key={style}
              onClick={() => updateLayout({ navigationStyle: style as any })}
              className={`p-3 text-sm font-medium rounded-lg border transition-colors capitalize ${
                customization.layout.navigationStyle === style
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const SectionSettings: React.FC = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-gray-900">Section Configuration</h3>
      {Object.entries(customization.sections).map(([sectionName, sectionConfig]) => (
        <div key={sectionName} className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-md font-medium text-gray-900 capitalize">{sectionName}</h4>
            <input
              type="checkbox"
              checked={sectionConfig.enabled}
              onChange={(e) => updateSection(sectionName as any, { enabled: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
          </div>
          
          {sectionConfig.enabled && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
              <select
                value={sectionConfig.style}
                onChange={(e) => updateSection(sectionName as any, { style: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {sectionName === 'hero' && (
                  <>
                    <option value="full">Full Screen</option>
                    <option value="compact">Compact</option>
                    <option value="split">Split Layout</option>
                  </>
                )}
                {sectionName === 'about' && (
                  <>
                    <option value="text">Text Only</option>
                    <option value="cards">Card Layout</option>
                    <option value="timeline">Timeline</option>
                  </>
                )}
                {sectionName === 'projects' && (
                  <>
                    <option value="grid">Grid</option>
                    <option value="masonry">Masonry</option>
                    <option value="carousel">Carousel</option>
                  </>
                )}
                {sectionName === 'skills' && (
                  <>
                    <option value="bars">Progress Bars</option>
                    <option value="circles">Circular Progress</option>
                    <option value="tags">Tag Cloud</option>
                  </>
                )}
                {(sectionName === 'experience' || sectionName === 'education') && (
                  <>
                    <option value="timeline">Timeline</option>
                    <option value="cards">Cards</option>
                    <option value="list">List</option>
                  </>
                )}
                {sectionName === 'contact' && (
                  <>
                    <option value="form">Contact Form</option>
                    <option value="info">Contact Info</option>
                    <option value="both">Both</option>
                  </>
                )}
              </select>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const BrandingSettings: React.FC = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Brand Identity</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL</label>
            <input
              type="url"
              value={customization.branding.logo || ''}
              onChange={(e) => updateBranding({ logo: e.target.value })}
              placeholder="https://example.com/logo.png"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Favicon URL</label>
            <input
              type="url"
              value={customization.branding.favicon || ''}
              onChange={(e) => updateBranding({ favicon: e.target.value })}
              placeholder="https://example.com/favicon.ico"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-md font-medium text-gray-900 mb-3">Social Links</h4>
        <div className="space-y-3">
          {Object.entries(customization.branding.socialLinks).map(([platform, url]) => (
            <div key={platform}>
              <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                {platform}
              </label>
              <input
                type="url"
                value={url || ''}
                onChange={(e) => updateBranding({
                  socialLinks: { ...customization.branding.socialLinks, [platform]: e.target.value }
                })}
                placeholder={`https://${platform}.com/username`}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Custom CSS</label>
        <textarea
          value={customization.branding.customCSS || ''}
          onChange={(e) => updateBranding({ customCSS: e.target.value })}
          placeholder="/* Add your custom CSS here */"
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-mono text-sm"
        />
        <p className="text-sm text-gray-500 mt-1">
          Add custom CSS to further customize your portfolio appearance
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Portfolio Customization</h2>
          <p className="text-gray-600 mt-1">Customize the look and feel of your portfolio</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={onPreview}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <EyeIcon className="h-4 w-4 mr-2" />
            Preview
          </button>
          <button
            onClick={onSave}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className={`mr-2 h-5 w-5 ${
                  activeTab === tab.id ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                }`} />
                <div className="text-left">
                  <div>{tab.name}</div>
                  <div className="text-xs text-gray-400">{tab.description}</div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'theme' && <ThemeSelector />}
        {activeTab === 'layout' && <LayoutSettings />}
        {activeTab === 'sections' && <SectionSettings />}
        {activeTab === 'branding' && <BrandingSettings />}
      </div>
    </div>
  );
};
