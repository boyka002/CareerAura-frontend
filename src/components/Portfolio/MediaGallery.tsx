import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import {
  PhotoIcon,
  VideoCameraIcon,
  XMarkIcon,
  PlusIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  PlayIcon,
  PauseIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline';

export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  title?: string;
  description?: string;
  alt?: string;
  size?: number;
  dimensions?: {
    width: number;
    height: number;
  };
  uploadedAt: string;
}

interface MediaGalleryProps {
  media: MediaItem[];
  onMediaAdd: (files: File[]) => void;
  onMediaRemove: (mediaId: string) => void;
  onMediaUpdate: (mediaId: string, updates: Partial<MediaItem>) => void;
  maxFiles?: number;
  allowedTypes?: string[];
  showUpload?: boolean;
  showThumbnails?: boolean;
  className?: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  media,
  onMediaAdd,
  onMediaRemove,
  onMediaUpdate,
  maxFiles = 10,
  allowedTypes = ['image/*', 'video/*'],
  showUpload = true,
  showThumbnails = true,
  className = ''
}) => {
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [editingMedia, setEditingMedia] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (media.length + acceptedFiles.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }
    onMediaAdd(acceptedFiles);
  }, [media.length, maxFiles, onMediaAdd]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: allowedTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxFiles: maxFiles - media.length,
    disabled: media.length >= maxFiles
  });

  const openLightbox = (mediaItem: MediaItem, index: number) => {
    setSelectedMedia(mediaItem);
    setCurrentIndex(index);
  };

  const closeLightbox = () => {
    setSelectedMedia(null);
    setIsPlaying(false);
  };

  const navigateMedia = (direction: 'prev' | 'next') => {
    const newIndex = direction === 'prev'
      ? (currentIndex - 1 + media.length) % media.length
      : (currentIndex + 1) % media.length;

    setCurrentIndex(newIndex);
    const newMedia = media[newIndex];
    if (newMedia) {
      setSelectedMedia(newMedia);
    }
    setIsPlaying(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const MediaThumbnail: React.FC<{ item: MediaItem; index: number }> = ({ item, index }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="relative group bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer"
      onClick={() => openLightbox(item, index)}
    >
      <div className="aspect-square relative overflow-hidden">
        {item.type === 'image' ? (
          <img
            src={item.url}
            alt={item.alt || item.title || 'Media item'}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="relative">
            <img
              src={item.thumbnail || item.url}
              alt={item.alt || item.title || 'Video thumbnail'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-black bg-opacity-50 rounded-full p-3">
                <PlayIcon className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
              VIDEO
            </div>
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingMedia(item.id);
              }}
              className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <PhotoIcon className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onMediaRemove(item.id);
              }}
              className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 transition-colors"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="text-sm font-medium text-gray-900 truncate">
          {item.title || `${item.type} ${index + 1}`}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-gray-500 capitalize">{item.type}</span>
          {item.size && (
            <span className="text-xs text-gray-500">{formatFileSize(item.size)}</span>
          )}
        </div>
        {item.dimensions && (
          <div className="text-xs text-gray-400 mt-1">
            {item.dimensions.width} × {item.dimensions.height}
          </div>
        )}
      </div>
    </motion.div>
  );

  const UploadArea: React.FC = () => (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
        isDragActive
          ? 'border-primary-400 bg-primary-50'
          : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
      } ${media.length >= maxFiles ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="bg-gray-100 rounded-full p-4">
            <PlusIcon className="h-8 w-8 text-gray-400" />
          </div>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {isDragActive ? 'Drop files here' : 'Upload Media'}
          </h3>
          <p className="text-gray-600 mb-4">
            Drag and drop images or videos, or click to browse
          </p>
          <div className="text-sm text-gray-500">
            <p>Supports: Images (JPG, PNG, GIF) and Videos (MP4, MOV, AVI)</p>
            <p>Maximum {maxFiles} files, up to 10MB each</p>
            <p>{media.length} / {maxFiles} files uploaded</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Upload Area */}
      {showUpload && media.length < maxFiles && <UploadArea />}

      {/* Media Grid */}
      {media.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Media Gallery ({media.length})
            </h3>
            {showThumbnails && (
              <div className="text-sm text-gray-600">
                Click any item to view in full size
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {media.map((item, index) => (
              <MediaThumbnail key={item.id} item={item} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {media.length === 0 && !showUpload && (
        <div className="text-center py-12">
          <PhotoIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No media files</h3>
          <p className="text-gray-600">Upload some images or videos to get started</p>
        </div>
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
            onClick={closeLightbox}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Navigation */}
              {media.length > 1 && (
                <>
                  <button
                    onClick={() => navigateMedia('prev')}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors z-10"
                  >
                    <ArrowLeftIcon className="h-6 w-6" />
                  </button>
                  <button
                    onClick={() => navigateMedia('next')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors z-10"
                  >
                    <ArrowRightIcon className="h-6 w-6" />
                  </button>
                </>
              )}

              {/* Close Button */}
              <button
                onClick={closeLightbox}
                className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors z-10"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>

              {/* Media Content */}
              <div className="bg-white rounded-lg overflow-hidden">
                {selectedMedia.type === 'image' ? (
                  <img
                    src={selectedMedia.url}
                    alt={selectedMedia.alt || selectedMedia.title}
                    className="max-w-full max-h-[70vh] object-contain"
                  />
                ) : (
                  <div className="relative">
                    <video
                      src={selectedMedia.url}
                      controls
                      autoPlay={isPlaying}
                      muted={isMuted}
                      className="max-w-full max-h-[70vh] object-contain"
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    />
                  </div>
                )}

                {/* Media Info */}
                <div className="p-4 bg-white">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {selectedMedia.title || `${selectedMedia.type} ${currentIndex + 1}`}
                  </h3>
                  {selectedMedia.description && (
                    <p className="text-gray-600 mb-2">{selectedMedia.description}</p>
                  )}
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="capitalize">{selectedMedia.type}</span>
                    <span>{currentIndex + 1} of {media.length}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setEditingMedia(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Edit Media</h3>
                <button
                  onClick={() => setEditingMedia(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const updates = {
                    title: formData.get('title') as string,
                    description: formData.get('description') as string,
                    alt: formData.get('alt') as string
                  };
                  onMediaUpdate(editingMedia, updates);
                  setEditingMedia(null);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    defaultValue={media.find(m => m.id === editingMedia)?.title || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={media.find(m => m.id === editingMedia)?.description || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    name="alt"
                    defaultValue={media.find(m => m.id === editingMedia)?.alt || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditingMedia(null)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700 transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
