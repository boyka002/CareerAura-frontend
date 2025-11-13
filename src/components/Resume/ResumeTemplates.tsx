import React, { useState } from 'react';
import { CheckIcon, EyeIcon } from '@heroicons/react/24/solid';
import { ResumeData } from './ResumeBuilder';
import { ResumePreviewWithCustomization } from './ResumePreviewWithCustomization';

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  preview: string;
  category: 'modern' | 'classic' | 'minimal';
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  features: string[];
}

export const resumeTemplates: ResumeTemplate[] = [
  {
    id: 'classic-professional',
    name: 'Classic Professional',
    description: 'Traditional single-column format, perfect for all industries',
    preview: '/templates/classic-professional.png',
    category: 'classic',
    colors: {
      primary: '#1f2937',
      secondary: '#4b5563',
      accent: '#6b7280'
    },
    features: ['Single column', 'Clean sections', 'ATS-friendly', 'Professional fonts']
  },
  {
    id: 'modern-professional',
    name: 'Modern Professional',
    description: 'Clean layout with subtle styling for tech and business roles',
    preview: '/templates/modern-professional.png',
    category: 'modern',
    colors: {
      primary: '#111827',
      secondary: '#374151',
      accent: '#6b7280'
    },
    features: ['Modern layout', 'Easy to scan', 'ATS-optimized', 'Professional']
  },
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    description: 'Simple, focused design that emphasizes your content',
    preview: '/templates/minimal-clean.png',
    category: 'minimal',
    colors: {
      primary: '#000000',
      secondary: '#4b5563',
      accent: '#9ca3af'
    },
    features: ['Minimal design', 'Content-focused', 'Easy to read', 'Versatile']
  }
];

interface ResumeTemplatesProps {
  selectedTemplate?: string;
  onTemplateSelect: (templateId: string, customColors?: any) => void;
  resumeData?: ResumeData;
}

export const ResumeTemplates: React.FC<ResumeTemplatesProps> = ({
  selectedTemplate,
  onTemplateSelect,
  resumeData
}) => {
  const categories = ['all', 'modern', 'classic', 'minimal'];
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);

  const filteredTemplates = selectedCategory === 'all'
    ? resumeTemplates
    : resumeTemplates.filter(template => template.category === selectedCategory);

  const handlePreview = (templateId: string) => {
    setPreviewTemplate(templateId);
  };

  const handleTemplateSelect = (templateId: string, customColors?: any) => {
    onTemplateSelect(templateId, customColors);
    setPreviewTemplate(null);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                selectedCategory === category
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className={`relative bg-white border-2 rounded-lg overflow-hidden cursor-pointer transition-all hover:shadow-lg ${
              selectedTemplate === template.id
                ? 'border-primary-500 ring-2 ring-primary-200'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => onTemplateSelect(template.id)}
          >
            {/* Selection Indicator */}
            {selectedTemplate === template.id && (
              <div className="absolute top-3 right-3 z-10 bg-primary-600 text-white rounded-full p-1">
                <CheckIcon className="h-4 w-4" />
              </div>
            )}

            {/* Template Preview */}
            <div className="aspect-[3/4] bg-gray-100 relative overflow-hidden group">
              {/* Mini Template Preview */}
              <div className="absolute inset-0 p-4 overflow-hidden">
                {template.id === 'classic-professional' && (
                  <div className="bg-white h-full p-3 text-[4px] leading-tight">
                    <div className="text-center border-b border-gray-400 pb-2 mb-2">
                      <div className="font-bold text-[6px] mb-1">YOUR NAME</div>
                      <div className="text-gray-600">email • phone • location</div>
                    </div>
                    <div className="mb-2">
                      <div className="font-bold text-[5px] uppercase border-b border-gray-300 mb-1">Professional Summary</div>
                      <div className="h-2 bg-gray-200 rounded mb-0.5"></div>
                      <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                    </div>
                    <div className="mb-2">
                      <div className="font-bold text-[5px] uppercase border-b border-gray-300 mb-1">Experience</div>
                      <div className="h-2 bg-gray-300 rounded mb-0.5"></div>
                      <div className="h-1.5 bg-gray-200 rounded mb-0.5"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-4/5"></div>
                    </div>
                    <div>
                      <div className="font-bold text-[5px] uppercase border-b border-gray-300 mb-1">Education</div>
                      <div className="h-2 bg-gray-300 rounded mb-0.5"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </div>
                )}
                {template.id === 'modern-professional' && (
                  <div className="bg-white h-full overflow-hidden">
                    <div className="p-2 text-white text-[4px]" style={{ backgroundColor: template.colors.primary }}>
                      <div className="font-bold text-[6px] mb-1">YOUR NAME</div>
                      <div>email • phone • location</div>
                    </div>
                    <div className="p-3 text-[4px]">
                      <div className="mb-2">
                        <div className="font-bold text-[5px] mb-1" style={{ color: template.colors.primary }}>Professional Summary</div>
                        <div className="h-2 bg-gray-200 rounded mb-0.5"></div>
                        <div className="h-2 bg-gray-200 rounded w-3/4"></div>
                      </div>
                      <div className="mb-2">
                        <div className="font-bold text-[5px] mb-1" style={{ color: template.colors.primary }}>Work Experience</div>
                        <div className="h-2 bg-gray-300 rounded mb-0.5"></div>
                        <div className="h-1.5 bg-gray-200 rounded mb-0.5"></div>
                        <div className="h-1.5 bg-gray-200 rounded w-4/5"></div>
                      </div>
                      <div>
                        <div className="font-bold text-[5px] mb-1" style={{ color: template.colors.primary }}>Skills</div>
                        <div className="h-1.5 bg-gray-200 rounded w-full mb-0.5"></div>
                        <div className="h-1.5 bg-gray-200 rounded w-5/6"></div>
                      </div>
                    </div>
                  </div>
                )}
                {template.id === 'minimal-clean' && (
                  <div className="bg-white h-full p-3 text-[4px]">
                    <div className="mb-2">
                      <div className="font-bold text-[7px] mb-1">YOUR NAME</div>
                      <div className="text-gray-600 text-[3.5px]">email • phone • location</div>
                    </div>
                    <div className="mb-2">
                      <div className="h-2 bg-gray-200 rounded mb-0.5"></div>
                      <div className="h-2 bg-gray-200 rounded w-3/4 mb-1"></div>
                    </div>
                    <div className="mb-2">
                      <div className="font-bold text-[5px] mb-1">Experience</div>
                      <div className="h-2 bg-gray-300 rounded mb-0.5"></div>
                      <div className="h-1.5 bg-gray-200 rounded mb-0.5"></div>
                      <div className="h-1.5 bg-gray-200 rounded w-4/5 mb-1"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      <div>
                        <div className="font-bold text-[5px] mb-0.5">Skills</div>
                        <div className="h-1.5 bg-gray-200 rounded mb-0.5"></div>
                        <div className="h-1.5 bg-gray-200 rounded w-3/4"></div>
                      </div>
                      <div>
                        <div className="font-bold text-[5px] mb-0.5">Education</div>
                        <div className="h-1.5 bg-gray-200 rounded mb-0.5"></div>
                        <div className="h-1.5 bg-gray-200 rounded w-4/5"></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Preview Button Overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePreview(template.id);
                  }}
                  className="px-4 py-2 bg-white text-gray-900 rounded-lg font-medium flex items-center space-x-2 hover:bg-gray-100 transition-colors"
                >
                  <EyeIcon className="h-5 w-5" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {/* Template Info */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                  {template.category}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-3">{template.description}</p>

              {/* Features */}
              <div className="space-y-1">
                {template.features.slice(0, 3).map((feature, index) => (
                  <div key={index} className="flex items-center text-xs text-gray-500">
                    <CheckIcon className="h-3 w-3 text-green-500 mr-1 flex-shrink-0" />
                    {feature}
                  </div>
                ))}
                {template.features.length > 3 && (
                  <div className="text-xs text-gray-400">
                    +{template.features.length - 3} more features
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

	      </div>


      {/* Template Customization moved into the Preview modal. No external controls here to avoid duplication. */}

      {/* Preview Modal with Customization */}
      {previewTemplate && resumeData && (
        <ResumePreviewWithCustomization
          resumeData={resumeData}
          templateId={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onTemplateSelect={handleTemplateSelect}
        />
      )}
    </>
  );
};
