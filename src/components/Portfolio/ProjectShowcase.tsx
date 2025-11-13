import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  EyeIcon, 
  CodeBracketIcon, 
  LinkIcon, 
  CalendarIcon,
  TagIcon,
  PhotoIcon,
  PlayIcon,
  XMarkIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { HeartIcon, ShareIcon } from '@heroicons/react/24/solid';

export interface ProjectMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  alt?: string;
  caption?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  technologies: string[];
  category: string;
  status: 'completed' | 'in-progress' | 'planned';
  startDate: string;
  endDate?: string;
  media: ProjectMedia[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  likes: number;
  views: number;
  tags: string[];
}

interface ProjectShowcaseProps {
  projects: Project[];
  onProjectClick: (project: Project) => void;
  onAddProject?: () => void;
  viewMode: 'grid' | 'list' | 'masonry';
  showAddButton?: boolean;
  isLoading?: boolean;
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  projects,
  onProjectClick,
  onAddProject,
  viewMode = 'grid',
  showAddButton = false,
  isLoading = false
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTech, setSelectedTech] = useState<string>('all');
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  // Get unique categories and technologies
  const categories = ['all', ...Array.from(new Set(projects.map(p => p.category)))];
  const technologies = ['all', ...Array.from(new Set(projects.flatMap(p => p.technologies)))];

  // Filter projects
  const filteredProjects = projects.filter(project => {
    const categoryMatch = selectedCategory === 'all' || project.category === selectedCategory;
    const techMatch = selectedTech === 'all' || project.technologies.includes(selectedTech);
    return categoryMatch && techMatch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'planned': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const ProjectCard: React.FC<{ project: Project; index: number }> = ({ project, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onMouseEnter={() => setHoveredProject(project.id)}
      onMouseLeave={() => setHoveredProject(null)}
      onClick={() => onProjectClick(project)}
    >
      {/* Project Image/Media */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {project.media.length > 0 && project.media[0] ? (
          <div className="relative">
            <img
              src={project.media[0].url}
              alt={project.media[0].alt || project.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {project.media[0].type === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-black bg-opacity-50 rounded-full p-3">
                  <PlayIcon className="h-8 w-8 text-white" />
                </div>
              </div>
            )}
            {project.media.length > 1 && (
              <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                +{project.media.length - 1} more
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <PhotoIcon className="h-12 w-12 text-gray-400" />
          </div>
        )}

        {/* Overlay on hover */}
        <AnimatePresence>
          {hoveredProject === project.id && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center space-x-4"
            >
              {project.liveUrl && (
                <motion.a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <EyeIcon className="h-5 w-5" />
                </motion.a>
              )}
              {project.githubUrl && (
                <motion.a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <CodeBracketIcon className="h-5 w-5" />
                </motion.a>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Featured badge */}
        {project.featured && (
          <div className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
            Featured
          </div>
        )}

        {/* Status badge */}
        <div className={`absolute bottom-2 left-2 text-xs px-2 py-1 rounded-full ${getStatusColor(project.status)}`}>
          {project.status.replace('-', ' ')}
        </div>
      </div>

      {/* Project Content */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
            {project.title}
          </h3>
          <div className="flex items-center space-x-2 text-gray-400">
            <div className="flex items-center space-x-1">
              <HeartIcon className="h-4 w-4" />
              <span className="text-xs">{project.likes}</span>
            </div>
            <div className="flex items-center space-x-1">
              <EyeIcon className="h-4 w-4" />
              <span className="text-xs">{project.views}</span>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {project.shortDescription}
        </p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-1 mb-4">
          {project.technologies.slice(0, 4).map((tech, index) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
              +{project.technologies.length - 4} more
            </span>
          )}
        </div>

        {/* Date and Category */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <CalendarIcon className="h-3 w-3" />
            <span>{new Date(project.startDate).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <TagIcon className="h-3 w-3" />
            <span>{project.category}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const AddProjectCard: React.FC = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-all duration-300 cursor-pointer group flex items-center justify-center min-h-[300px]"
      onClick={onAddProject}
    >
      <div className="text-center">
        <PlusIcon className="h-12 w-12 text-gray-400 group-hover:text-primary-600 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-600 group-hover:text-primary-700 mb-2">
          Add New Project
        </h3>
        <p className="text-sm text-gray-500">
          Showcase your latest work
        </p>
      </div>
    </motion.div>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Loading skeleton */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 h-10 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex-1 h-10 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 overflow-hidden animate-pulse">
              <div className="aspect-video bg-gray-200"></div>
              <div className="p-6 space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="flex gap-2">
                  <div className="h-6 bg-gray-200 rounded w-16"></div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Category Filter */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>

        {/* Technology Filter */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Technology</label>
          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {technologies.map(tech => (
              <option key={tech} value={tech}>
                {tech === 'all' ? 'All Technologies' : tech}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className={`
        ${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : ''}
        ${viewMode === 'list' ? 'space-y-4' : ''}
        ${viewMode === 'masonry' ? 'columns-1 md:columns-2 lg:columns-3 gap-6' : ''}
      `}>
        {showAddButton && <AddProjectCard />}
        {filteredProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
          <p className="text-gray-600 mb-4">
            {selectedCategory !== 'all' || selectedTech !== 'all' 
              ? 'Try adjusting your filters to see more projects.'
              : 'Start by adding your first project to showcase your work.'
            }
          </p>
          {showAddButton && (
            <button
              onClick={onAddProject}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Your First Project
            </button>
          )}
        </div>
      )}
    </div>
  );
};
