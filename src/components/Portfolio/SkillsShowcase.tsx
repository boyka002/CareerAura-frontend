import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  StarIcon, 
  ChartBarIcon, 
  AcademicCapIcon,
  BriefcaseIcon,
  TrophyIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';

export interface Skill {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 1-100
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsOfExperience: number;
  projects: number;
  certifications?: string[];
  description?: string;
  icon?: string;
  color?: string;
}

export interface SkillCategory {
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  skills: Skill[];
}

interface SkillsShowcaseProps {
  skills: Skill[];
  viewMode: 'grid' | 'bars' | 'radar' | 'categories';
  showDetails?: boolean;
  animated?: boolean;
}

export const SkillsShowcase: React.FC<SkillsShowcaseProps> = ({
  skills,
  viewMode = 'categories',
  showDetails = true,
  animated = true
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);

  // Group skills by category
  const skillCategories: SkillCategory[] = [
    {
      name: 'Frontend',
      description: 'User interface and experience technologies',
      icon: ChartBarIcon,
      color: 'blue',
      skills: skills.filter(s => s.category === 'Frontend')
    },
    {
      name: 'Backend',
      description: 'Server-side and database technologies',
      icon: BriefcaseIcon,
      color: 'green',
      skills: skills.filter(s => s.category === 'Backend')
    },
    {
      name: 'Tools & Platforms',
      description: 'Development tools and cloud platforms',
      icon: TrophyIcon,
      color: 'purple',
      skills: skills.filter(s => s.category === 'Tools & Platforms')
    },
    {
      name: 'Soft Skills',
      description: 'Communication and leadership abilities',
      icon: AcademicCapIcon,
      color: 'orange',
      skills: skills.filter(s => s.category === 'Soft Skills')
    }
  ];

  const filteredSkills = selectedCategory === 'all' 
    ? skills 
    : skills.filter(skill => skill.category === selectedCategory);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-red-100 text-red-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-blue-100 text-blue-800';
      case 'expert': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (color: string) => {
    const colors = {
      blue: 'bg-blue-500',
      green: 'bg-green-500',
      purple: 'bg-purple-500',
      orange: 'bg-orange-500',
      red: 'bg-red-500',
      yellow: 'bg-yellow-500'
    };
    return colors[color as keyof typeof colors] || 'bg-gray-500';
  };

  const SkillCard: React.FC<{ skill: Skill; index: number }> = ({ skill, index }) => (
    <motion.div
      initial={animated ? { opacity: 0, y: 20 } : {}}
      animate={animated ? { opacity: 1, y: 0 } : {}}
      transition={animated ? { duration: 0.3, delay: index * 0.1 } : {}}
      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all duration-300"
      onMouseEnter={() => setHoveredSkill(skill.id)}
      onMouseLeave={() => setHoveredSkill(null)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          {skill.icon && (
            <div className={`w-10 h-10 rounded-lg ${skill.color || 'bg-primary-100'} flex items-center justify-center`}>
              <span className="text-lg">{skill.icon}</span>
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{skill.name}</h3>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(skill.level)}`}>
              {skill.level}
            </span>
          </div>
        </div>
        
        {/* Star Rating */}
        <div className="flex items-center space-x-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIconSolid
              key={star}
              className={`h-4 w-4 ${
                star <= Math.round(skill.proficiency / 20)
                  ? 'text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Proficiency Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Proficiency</span>
          <span className="text-sm text-gray-600">{skill.proficiency}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-primary-600 h-2 rounded-full"
            initial={animated ? { width: 0 } : { width: `${skill.proficiency}%` }}
            animate={{ width: `${skill.proficiency}%` }}
            transition={animated ? { duration: 1, delay: index * 0.1 } : {}}
          />
        </div>
      </div>

      {showDetails && (
        <div className="space-y-3">
          {/* Experience and Projects */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <ClockIcon className="h-4 w-4" />
              <span>{skill.yearsOfExperience} years</span>
            </div>
            <div className="flex items-center space-x-1">
              <BriefcaseIcon className="h-4 w-4" />
              <span>{skill.projects} projects</span>
            </div>
          </div>

          {/* Description */}
          {skill.description && (
            <p className="text-sm text-gray-600">{skill.description}</p>
          )}

          {/* Certifications */}
          {skill.certifications && skill.certifications.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Certifications</h4>
              <div className="flex flex-wrap gap-1">
                {skill.certifications.map((cert, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"
                  >
                    <TrophyIcon className="h-3 w-3 mr-1" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );

  const SkillBar: React.FC<{ skill: Skill; index: number }> = ({ skill, index }) => (
    <motion.div
      initial={animated ? { opacity: 0, x: -20 } : {}}
      animate={animated ? { opacity: 1, x: 0 } : {}}
      transition={animated ? { duration: 0.3, delay: index * 0.1 } : {}}
      className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          {skill.icon && (
            <span className="text-2xl">{skill.icon}</span>
          )}
          <div>
            <h3 className="text-md font-semibold text-gray-900">{skill.name}</h3>
            <span className="text-sm text-gray-600">{skill.level}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-primary-600">{skill.proficiency}%</div>
          <div className="text-xs text-gray-500">{skill.yearsOfExperience}y exp</div>
        </div>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3">
        <motion.div
          className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full"
          initial={animated ? { width: 0 } : { width: `${skill.proficiency}%` }}
          animate={{ width: `${skill.proficiency}%` }}
          transition={animated ? { duration: 1, delay: index * 0.1 } : {}}
        />
      </div>
    </motion.div>
  );

  const CategoryView: React.FC = () => (
    <div className="space-y-8">
      {skillCategories.map((category, categoryIndex) => (
        category.skills.length > 0 && (
          <motion.div
            key={category.name}
            initial={animated ? { opacity: 0, y: 20 } : {}}
            animate={animated ? { opacity: 1, y: 0 } : {}}
            transition={animated ? { duration: 0.3, delay: categoryIndex * 0.2 } : {}}
            className="bg-white rounded-lg border border-gray-200 p-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className={`w-12 h-12 rounded-lg ${getCategoryColor(category.color)} flex items-center justify-center`}>
                <category.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{category.name}</h2>
                <p className="text-gray-600">{category.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.skills.map((skill, skillIndex) => (
                <div key={skill.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {skill.icon && <span className="text-lg">{skill.icon}</span>}
                      <h3 className="font-semibold text-gray-900">{skill.name}</h3>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(skill.level)}`}>
                      {skill.level}
                    </span>
                  </div>
                  
                  <div className="mb-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">Proficiency</span>
                      <span className="text-sm font-medium text-gray-900">{skill.proficiency}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full ${getCategoryColor(category.color)}`}
                        initial={animated ? { width: 0 } : { width: `${skill.proficiency}%` }}
                        animate={{ width: `${skill.proficiency}%` }}
                        transition={animated ? { duration: 1, delay: (categoryIndex * 0.2) + (skillIndex * 0.1) } : {}}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{skill.yearsOfExperience} years</span>
                    <span>{skill.projects} projects</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Category Filter (for non-category views) */}
      {viewMode !== 'categories' && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
              selectedCategory === 'all'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Skills
          </button>
          {skillCategories.map(category => (
            category.skills.length > 0 && (
              <button
                key={category.name}
                onClick={() => setSelectedCategory(category.name)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                  selectedCategory === category.name
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            )
          ))}
        </div>
      )}

      {/* Render based on view mode */}
      {viewMode === 'categories' && <CategoryView />}
      
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill, index) => (
            <SkillCard key={skill.id} skill={skill} index={index} />
          ))}
        </div>
      )}

      {viewMode === 'bars' && (
        <div className="space-y-4">
          {filteredSkills
            .sort((a, b) => b.proficiency - a.proficiency)
            .map((skill, index) => (
              <SkillBar key={skill.id} skill={skill} index={index} />
            ))}
        </div>
      )}

      {/* Empty State */}
      {filteredSkills.length === 0 && viewMode !== 'categories' && (
        <div className="text-center py-12">
          <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No skills found</h3>
          <p className="text-gray-600">
            Try selecting a different category to see more skills.
          </p>
        </div>
      )}
    </div>
  );
};
