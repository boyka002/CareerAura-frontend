import React, { useState } from 'react';
import { ResumeData } from './ResumeBuilder';
import { ResumeTemplate, resumeTemplates } from './ResumeTemplates';
import { ResumePreview } from './ResumePreview';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface ResumePreviewWithCustomizationProps {
  resumeData: ResumeData;
  templateId: string;
  onClose: () => void;
  onTemplateSelect: (templateId: string, customColors?: any) => void;
}

export const ResumePreviewWithCustomization: React.FC<ResumePreviewWithCustomizationProps> = ({
  resumeData,
  templateId,
  onClose,
  onTemplateSelect
}) => {
  const baseTemplate = resumeTemplates.find(t => t.id === templateId) || resumeTemplates[0];

  const [customColors, setCustomColors] = useState({
    primary: baseTemplate.colors.primary,
    secondary: baseTemplate.colors.secondary,
    accent: baseTemplate.colors.accent
  });

  const [scale, setScale] = useState(0.7);

  // Typography options
  const [fontFamily, setFontFamily] = useState('Inter');
  const [fontSize, setFontSize] = useState('medium');

  // Layout options
  const [showPhoto, setShowPhoto] = useState(false);
  const [includeIcons, setIncludeIcons] = useState(true);
  const [twoColumns, setTwoColumns] = useState(false);
  const [skillsBar, setSkillsBar] = useState(false);

  const handleColorChange = (colorKey: string, value: string) => {
    setCustomColors(prev => ({
      ...prev,
      [colorKey]: value
    }));
  };

  const handleApplyTemplate = () => {
    const options = {
      colors: customColors,
      typography: { fontFamily, fontSize },
      layout: { showPhoto, includeIcons, twoColumns, skillsBar }
    };
    onTemplateSelect(templateId, options);
    onClose();
  };

  const getFontSizeValue = () => {
    switch(fontSize) {
      case 'small': return '10pt';
      case 'medium': return '12pt';
      case 'large': return '14pt';
      default: return '12pt';
    }
  };

  // Use the ResumePreview component which has all template layouts
  const renderPreview = () => {
    return (
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}>
        <ResumePreview
          resumeData={resumeData}
          templateId={templateId}
          scale={1} // We handle scaling in the wrapper
        />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black bg-opacity-75 flex flex-col lg:flex-row">
      {/* Left Side - Preview */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col items-center bg-gray-100">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full max-w-4xl">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            {baseTemplate.name} Preview
          </h3>
          <div className="flex items-center space-x-3 sm:space-x-4">
            <label className="text-xs sm:text-sm text-gray-700 whitespace-nowrap">
              Zoom: {Math.round(scale * 100)}%
            </label>
            <input
              type="range"
              min="0.4"
              max="1"
              step="0.1"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-24 sm:w-32"
            />
          </div>
        </div>
        <div className="shadow-2xl">
          {renderPreview()}
        </div>
      </div>

      {/* Right Side - Customization Panel */}
      <div className="w-full lg:w-96 bg-white shadow-2xl overflow-y-auto max-h-[50vh] lg:max-h-none">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 z-10">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Customize Template</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Color Customization */}
          <div>
            <h4 className="text-md font-semibold text-gray-900 mb-4">Colors</h4>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={customColors.primary}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customColors.primary}
                    onChange={(e) => handleColorChange('primary', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    placeholder="#2563eb"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Secondary
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={customColors.secondary}
                    onChange={(e) => handleColorChange('secondary', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customColors.secondary}
                    onChange={(e) => handleColorChange('secondary', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    placeholder="#64748b"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Accent
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={customColors.accent}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={customColors.accent}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white"
                    placeholder="#0ea5e9"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="pt-4 border-t border-gray-200">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Typography</h4>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Family
                </label>
                <select
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Lato">Lato</option>
                  <option value="Montserrat">Montserrat</option>
                  <option value="Arial">Arial</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Georgia">Georgia</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Size
                </label>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="small">Small (10pt)</option>
                  <option value="medium">Medium (12pt)</option>
                  <option value="large">Large (14pt)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Layout Options */}
          <div className="pt-4 border-t border-gray-200">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Layout Options</h4>

            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPhoto}
                  onChange={(e) => setShowPhoto(e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Show photo</span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeIcons}
                  onChange={(e) => setIncludeIcons(e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Include icons</span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={twoColumns}
                  onChange={(e) => setTwoColumns(e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Two columns</span>
              </label>

              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={skillsBar}
                  onChange={(e) => setSkillsBar(e.target.checked)}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">Skills bar</span>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 sm:pt-6 border-t border-gray-200 space-y-2 sm:space-y-3">
            <button
              onClick={handleApplyTemplate}
              className="w-full px-4 py-2 sm:py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm sm:text-base"
            >
              Apply Template
            </button>
            <button
              onClick={onClose}
              className="w-full px-4 py-2 sm:py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm sm:text-base"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

