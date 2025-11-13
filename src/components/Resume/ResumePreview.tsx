import React from 'react';
import { ResumeData } from './ResumeBuilder';
import { ResumeTemplate, resumeTemplates } from './ResumeTemplates';

interface ResumePreviewProps {
  resumeData: ResumeData;
  templateId?: string;
  scale?: number;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  resumeData,
  templateId = 'modern-professional',
  scale = 0.75
}) => {
  const template = resumeTemplates.find(t => t.id === templateId) || resumeTemplates[0];

  const renderModernProfessional = () => (
    <div className="bg-white shadow-lg" style={{ 
      width: '8.5in', 
      minHeight: '11in',
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
      fontFamily: 'Inter, sans-serif'
    }}>
      {/* Header */}
      <div className="p-8 pb-6" style={{ backgroundColor: template.colors.primary }}>
        <h1 className="text-4xl font-bold text-white mb-2">
          {resumeData.personalInfo.fullName || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-4 text-white text-sm">
          {resumeData.personalInfo.email && (
            <span>📧 {resumeData.personalInfo.email}</span>
          )}
          {resumeData.personalInfo.phone && (
            <span>📱 {resumeData.personalInfo.phone}</span>
          )}
          {resumeData.personalInfo.location && (
            <span>📍 {resumeData.personalInfo.location}</span>
          )}
        </div>
        {(resumeData.personalInfo.linkedin || resumeData.personalInfo.website) && (
          <div className="flex flex-wrap gap-4 text-white text-sm mt-2">
            {resumeData.personalInfo.linkedin && (
              <a href={resumeData.personalInfo.linkedin} className="hover:underline">
                🔗 LinkedIn
              </a>
            )}
            {resumeData.personalInfo.website && (
              <a href={resumeData.personalInfo.website} className="hover:underline">
                🌐 Website
              </a>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-8">
        {/* Professional Summary */}
        {resumeData.personalInfo.summary && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Professional Summary
            </h2>
            <p className="text-gray-700 leading-relaxed">{resumeData.personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {resumeData.experience && resumeData.experience.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Work Experience
            </h2>
            {resumeData.experience.map((exp, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-lg font-semibold text-gray-900">{exp.position}</h3>
                  <span className="text-sm text-gray-600">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-md font-medium mb-2" style={{ color: template.colors.secondary }}>
                  {exp.company}
                </p>
                <p className="text-gray-700 leading-relaxed">{exp.description}</p>
                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside mt-2 text-gray-700">
                    {exp.achievements.map((achievement, i) => (
                      <li key={i}>{achievement}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {resumeData.education && resumeData.education.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Education
            </h2>
            {resumeData.education.map((edu, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-lg font-semibold text-gray-900">{edu.degree} in {edu.field}</h3>
                  <span className="text-sm text-gray-600">
                    {edu.startDate} - {edu.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-md font-medium" style={{ color: template.colors.secondary }}>
                  {edu.institution}
                </p>
                {edu.gpa && (
                  <p className="text-sm text-gray-600 mt-1">GPA: {edu.gpa}</p>
                )}
                {edu.honors && (
                  <p className="text-sm text-gray-700 mt-1">{edu.honors}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {resumeData.skills && resumeData.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Skills
            </h2>
            {resumeData.skills.map((skillGroup, index) => (
              <div key={index} className="mb-2">
                <span className="font-semibold text-gray-900">{skillGroup.category}: </span>
                <span className="text-gray-700">
                  {Array.isArray(skillGroup.items) 
                    ? skillGroup.items.join(', ') 
                    : skillGroup.items}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {resumeData.projects && resumeData.projects.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Projects
            </h2>
            {resumeData.projects.map((project, index) => (
              <div key={index} className="mb-3">
                <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                {project.url && (
                  <a href={project.url} className="text-sm hover:underline" style={{ color: template.colors.accent }}>
                    {project.url}
                  </a>
                )}
                <p className="text-gray-700 mt-1">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">Technologies:</span> {project.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {resumeData.certifications && resumeData.certifications.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-3" style={{ color: template.colors.primary }}>
              Certifications
            </h2>
            {resumeData.certifications.map((cert, index) => (
              <div key={index} className="mb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                    <p className="text-sm text-gray-600">{cert.issuer}</p>
                  </div>
                  <span className="text-sm text-gray-600">{cert.date}</span>
                </div>
                {cert.url && (
                  <a href={cert.url} className="text-sm hover:underline" style={{ color: template.colors.accent }}>
                    View Credential
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // 2. Minimal Clean - Ultra-simple black text, maximum white space
  const renderMinimalClean = () => (
    <div className="bg-white shadow-lg" style={{
      width: '8.5in',
      minHeight: '11in',
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div className="p-12">
        {/* Header - Left-aligned, minimal */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-black mb-3">
            {resumeData.personalInfo.fullName || 'Your Name'}
          </h1>
          <div className="text-sm text-gray-600 space-x-3">
            {resumeData.personalInfo.email && <span>{resumeData.personalInfo.email}</span>}
            {resumeData.personalInfo.phone && <span>• {resumeData.personalInfo.phone}</span>}
            {resumeData.personalInfo.location && <span>• {resumeData.personalInfo.location}</span>}
          </div>
          {(resumeData.personalInfo.linkedin || resumeData.personalInfo.website) && (
            <div className="text-sm text-gray-600 mt-1 space-x-3">
              {resumeData.personalInfo.linkedin && <span>{resumeData.personalInfo.linkedin}</span>}
              {resumeData.personalInfo.website && <span>• {resumeData.personalInfo.website}</span>}
            </div>
          )}
        </div>

        {/* Summary */}
        {resumeData.personalInfo.summary && (
          <div className="mb-8">
            <p className="text-gray-800 leading-relaxed text-base">{resumeData.personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {resumeData.experience && resumeData.experience.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-black mb-4">Experience</h2>
            {resumeData.experience.map((exp, index) => (
              <div key={index} className="mb-5">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-lg font-semibold text-black">{exp.position}</h3>
                  <span className="text-sm text-gray-500">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-base text-gray-700 mb-2">{exp.company}</p>
                <p className="text-gray-700 leading-relaxed">{exp.description}</p>
                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside mt-2 text-gray-700 space-y-1">
                    {exp.achievements.map((achievement, i) => (
                      <li key={i}>{achievement}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {resumeData.education && resumeData.education.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-black mb-4">Education</h2>
            {resumeData.education.map((edu, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="text-lg font-semibold text-black">{edu.degree} in {edu.field}</h3>
                  <span className="text-sm text-gray-500">
                    {edu.startDate} - {edu.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-base text-gray-700">{edu.institution}</p>
                {edu.gpa && <p className="text-sm text-gray-600 mt-1">GPA: {edu.gpa}</p>}
                {edu.honors && <p className="text-sm text-gray-700 mt-1">{edu.honors}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {resumeData.skills && resumeData.skills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-black mb-4">Skills</h2>
            {resumeData.skills.map((skillGroup, index) => (
              <div key={index} className="mb-2">
                <span className="font-semibold text-black">{skillGroup.category}: </span>
                <span className="text-gray-700">
                  {Array.isArray(skillGroup.items)
                    ? skillGroup.items.join(', ')
                    : skillGroup.items}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {resumeData.projects && resumeData.projects.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-black mb-4">Projects</h2>
            {resumeData.projects.map((project, index) => (
              <div key={index} className="mb-4">
                <h3 className="text-lg font-semibold text-black">{project.name}</h3>
                {project.url && (
                  <a href={project.url} className="text-sm text-gray-600 hover:underline">
                    {project.url}
                  </a>
                )}
                <p className="text-gray-700 mt-1">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">Technologies:</span> {project.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {resumeData.certifications && resumeData.certifications.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-black mb-4">Certifications</h2>
            {resumeData.certifications.map((cert, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-black">{cert.name}</h3>
                    <p className="text-sm text-gray-600">{cert.issuer}</p>
                  </div>
                  <span className="text-sm text-gray-500">{cert.date}</span>
                </div>
                {cert.url && (
                  <a href={cert.url} className="text-sm text-gray-600 hover:underline">
                    View Credential
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // 1. Classic Professional - Traditional centered header with underline
  const renderClassicProfessional = () => (
    <div className="bg-white shadow-lg" style={{
      width: '8.5in',
      minHeight: '11in',
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
      fontFamily: 'Georgia, serif'
    }}>
      <div className="p-8">
        {/* Header - Centered with underline */}
        <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {resumeData.personalInfo.fullName || 'Your Name'}
          </h1>
          <div className="text-sm text-gray-600">
            {[
              resumeData.personalInfo.email,
              resumeData.personalInfo.phone,
              resumeData.personalInfo.location
            ].filter(Boolean).join(' • ')}
          </div>
          {(resumeData.personalInfo.linkedin || resumeData.personalInfo.website) && (
            <div className="text-sm text-gray-600 mt-1">
              {[resumeData.personalInfo.linkedin, resumeData.personalInfo.website]
                .filter(Boolean)
                .join(' • ')}
            </div>
          )}
        </div>

        {/* Summary */}
        {resumeData.personalInfo.summary && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Professional Summary
            </h2>
            <p className="text-gray-700 leading-relaxed">{resumeData.personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {resumeData.experience && resumeData.experience.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Professional Experience
            </h2>
            {resumeData.experience.map((exp, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-md font-bold text-gray-900">{exp.position}</h3>
                  <span className="text-sm text-gray-600">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-md italic text-gray-700 mb-2">{exp.company}</p>
                <p className="text-gray-700 leading-relaxed">{exp.description}</p>
                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="list-disc list-inside mt-2 text-gray-700">
                    {exp.achievements.map((achievement, i) => (
                      <li key={i}>{achievement}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {resumeData.education && resumeData.education.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Education
            </h2>
            {resumeData.education.map((edu, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="text-md font-bold text-gray-900">{edu.degree} in {edu.field}</h3>
                  <span className="text-sm text-gray-600">
                    {edu.startDate} - {edu.endDate || 'Present'}
                  </span>
                </div>
                <p className="text-md italic text-gray-700">{edu.institution}</p>
                {edu.gpa && <p className="text-sm text-gray-600 mt-1">GPA: {edu.gpa}</p>}
                {edu.honors && <p className="text-sm text-gray-700 mt-1">{edu.honors}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {resumeData.skills && resumeData.skills.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Skills
            </h2>
            {resumeData.skills.map((skillGroup, index) => (
              <div key={index} className="mb-2">
                <span className="font-semibold text-gray-900">{skillGroup.category}: </span>
                <span className="text-gray-700">
                  {Array.isArray(skillGroup.items)
                    ? skillGroup.items.join(', ')
                    : skillGroup.items}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {resumeData.projects && resumeData.projects.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Projects
            </h2>
            {resumeData.projects.map((project, index) => (
              <div key={index} className="mb-3">
                <h3 className="text-md font-bold text-gray-900">{project.name}</h3>
                {project.url && (
                  <a href={project.url} className="text-sm text-gray-600 hover:underline">
                    {project.url}
                  </a>
                )}
                <p className="text-gray-700 mt-1">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium">Technologies:</span> {project.technologies.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {resumeData.certifications && resumeData.certifications.length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2 uppercase tracking-wide border-b border-gray-300 pb-1">
              Certifications
            </h2>
            {resumeData.certifications.map((cert, index) => (
              <div key={index} className="mb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                    <p className="text-sm text-gray-600">{cert.issuer}</p>
                  </div>
                  <span className="text-sm text-gray-600">{cert.date}</span>
                </div>
                {cert.url && (
                  <a href={cert.url} className="text-sm text-gray-600 hover:underline">
                    View Credential
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Render based on specific template ID for unique layouts
  switch (template.id) {
    case 'classic-professional':
      return renderClassicProfessional();
    case 'modern-professional':
      return renderModernProfessional();
    case 'minimal-clean':
      return renderMinimalClean();
    default:
      return renderModernProfessional();
  }
};

