// Accessibility utilities and helpers

import { useEffect, useRef, useState } from 'react';

// ARIA utilities
export const ariaUtils = {
  // Generate unique IDs for ARIA relationships
  generateId: (prefix: string = 'aria'): string => {
    return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
  },

  // Create ARIA describedby relationships
  createDescribedBy: (ids: string[]): string => {
    return ids.filter(Boolean).join(' ');
  },

  // Create ARIA labelledby relationships
  createLabelledBy: (ids: string[]): string => {
    return ids.filter(Boolean).join(' ');
  },

  // ARIA live region announcements
  announce: (message: string, priority: 'polite' | 'assertive' = 'polite'): void => {
    const announcer = document.getElementById('aria-live-announcer') || createLiveRegion();
    announcer.setAttribute('aria-live', priority);
    announcer.textContent = message;
    
    // Clear after announcement
    setTimeout(() => {
      announcer.textContent = '';
    }, 1000);
  },

  // Focus management
  trapFocus: (container: HTMLElement): (() => void) => {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);
    firstElement?.focus();

    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  },

  // Restore focus to previous element
  createFocusManager: () => {
    let previousFocus: HTMLElement | null = null;

    return {
      saveFocus: () => {
        previousFocus = document.activeElement as HTMLElement;
      },
      restoreFocus: () => {
        if (previousFocus && typeof previousFocus.focus === 'function') {
          previousFocus.focus();
        }
      }
    };
  }
};

// Create live region for announcements
const createLiveRegion = (): HTMLElement => {
  const existing = document.getElementById('aria-live-announcer');
  if (existing) return existing;

  const announcer = document.createElement('div');
  announcer.id = 'aria-live-announcer';
  announcer.setAttribute('aria-live', 'polite');
  announcer.setAttribute('aria-atomic', 'true');
  announcer.style.cssText = `
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  `;
  document.body.appendChild(announcer);
  return announcer;
};

// Keyboard navigation utilities
export const keyboardUtils = {
  // Common keyboard event handlers
  handleEscapeKey: (callback: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      callback();
    }
  },

  handleEnterKey: (callback: () => void) => (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      callback();
    }
  },

  handleSpaceKey: (callback: () => void) => (e: KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      callback();
    }
  },

  handleArrowKeys: (callbacks: {
    up?: () => void;
    down?: () => void;
    left?: () => void;
    right?: () => void;
  }) => (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        callbacks.up?.();
        break;
      case 'ArrowDown':
        e.preventDefault();
        callbacks.down?.();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        callbacks.left?.();
        break;
      case 'ArrowRight':
        e.preventDefault();
        callbacks.right?.();
        break;
    }
  },

  // Roving tabindex for complex widgets
  createRovingTabindex: (container: HTMLElement, selector: string) => {
    const items = container.querySelectorAll(selector) as NodeListOf<HTMLElement>;
    let currentIndex = 0;

    const updateTabindex = () => {
      items.forEach((item, index) => {
        item.tabIndex = index === currentIndex ? 0 : -1;
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          e.preventDefault();
          currentIndex = (currentIndex + 1) % items.length;
          updateTabindex();
          items[currentIndex].focus();
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          e.preventDefault();
          currentIndex = currentIndex === 0 ? items.length - 1 : currentIndex - 1;
          updateTabindex();
          items[currentIndex].focus();
          break;
        case 'Home':
          e.preventDefault();
          currentIndex = 0;
          updateTabindex();
          items[currentIndex].focus();
          break;
        case 'End':
          e.preventDefault();
          currentIndex = items.length - 1;
          updateTabindex();
          items[currentIndex].focus();
          break;
      }
    };

    updateTabindex();
    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }
};

// Color contrast utilities
export const colorUtils = {
  // Calculate relative luminance
  getLuminance: (hex: string): number => {
    const rgb = hexToRgb(hex);
    if (!rgb) return 0;

    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  },

  // Calculate contrast ratio
  getContrastRatio: (color1: string, color2: string): number => {
    const lum1 = colorUtils.getLuminance(color1);
    const lum2 = colorUtils.getLuminance(color2);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return (brightest + 0.05) / (darkest + 0.05);
  },

  // Check if contrast meets WCAG standards
  meetsContrastRequirement: (
    color1: string, 
    color2: string, 
    level: 'AA' | 'AAA' = 'AA',
    size: 'normal' | 'large' = 'normal'
  ): boolean => {
    const ratio = colorUtils.getContrastRatio(color1, color2);
    
    if (level === 'AAA') {
      return size === 'large' ? ratio >= 4.5 : ratio >= 7;
    } else {
      return size === 'large' ? ratio >= 3 : ratio >= 4.5;
    }
  },

  // Generate accessible color palette
  generateAccessiblePalette: (baseColor: string): AccessiblePalette => {
    const variations = [];
    const base = hexToRgb(baseColor);
    if (!base) return { primary: baseColor, variations: [] };

    for (let i = 0; i < 10; i++) {
      const factor = i * 0.1;
      const r = Math.round(base.r * (1 - factor) + 255 * factor);
      const g = Math.round(base.g * (1 - factor) + 255 * factor);
      const b = Math.round(base.b * (1 - factor) + 255 * factor);
      variations.push(rgbToHex(r, g, b));
    }

    return {
      primary: baseColor,
      variations,
      accessible: variations.filter(color => 
        colorUtils.meetsContrastRequirement(color, '#ffffff') ||
        colorUtils.meetsContrastRequirement(color, '#000000')
      )
    };
  }
};

// Helper functions
const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

const rgbToHex = (r: number, g: number, b: number): string => {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
};

// React hooks for accessibility
export const useAccessibleFocus = (isOpen: boolean) => {
  const focusManager = useRef(ariaUtils.createFocusManager());

  useEffect(() => {
    if (isOpen) {
      focusManager.current.saveFocus();
    } else {
      focusManager.current.restoreFocus();
    }
  }, [isOpen]);

  return focusManager.current;
};

export const useAnnouncer = () => {
  return {
    announce: ariaUtils.announce,
    announcePolite: (message: string) => ariaUtils.announce(message, 'polite'),
    announceAssertive: (message: string) => ariaUtils.announce(message, 'assertive')
  };
};

export const useKeyboardNavigation = (
  items: string[],
  onSelect: (index: number) => void
) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(prev => (prev + 1) % items.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(prev => prev === 0 ? items.length - 1 : prev - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        onSelect(activeIndex);
        break;
      case 'Home':
        e.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        setActiveIndex(items.length - 1);
        break;
    }
  };

  return {
    activeIndex,
    setActiveIndex,
    handleKeyDown
  };
};

// Accessibility testing utilities
export const a11yTesting = {
  // Check for common accessibility issues
  auditElement: (element: HTMLElement): AccessibilityIssue[] => {
    const issues: AccessibilityIssue[] = [];

    // Check for missing alt text
    const images = element.querySelectorAll('img');
    images.forEach((img, index) => {
      if (!img.alt && !img.getAttribute('aria-label')) {
        issues.push({
          type: 'missing-alt-text',
          severity: 'error',
          element: `img[${index}]`,
          message: 'Image missing alt text or aria-label',
          wcagReference: '1.1.1'
        });
      }
    });

    // Check for missing form labels
    const inputs = element.querySelectorAll('input, textarea, select');
    inputs.forEach((input, index) => {
      const id = input.getAttribute('id');
      const ariaLabel = input.getAttribute('aria-label');
      const ariaLabelledBy = input.getAttribute('aria-labelledby');
      
      if (!ariaLabel && !ariaLabelledBy && (!id || !element.querySelector(`label[for="${id}"]`))) {
        issues.push({
          type: 'missing-form-label',
          severity: 'error',
          element: `${input.tagName.toLowerCase()}[${index}]`,
          message: 'Form control missing accessible label',
          wcagReference: '1.3.1'
        });
      }
    });

    // Check heading hierarchy
    const headings = element.querySelectorAll('h1, h2, h3, h4, h5, h6');
    let lastLevel = 0;
    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.charAt(1));
      if (level > lastLevel + 1) {
        issues.push({
          type: 'heading-hierarchy',
          severity: 'warning',
          element: `${heading.tagName.toLowerCase()}[${index}]`,
          message: `Heading level ${level} follows h${lastLevel}, skipping levels`,
          wcagReference: '1.3.1'
        });
      }
      lastLevel = level;
    });

    // Check color contrast
    const textElements = element.querySelectorAll('p, span, div, a, button, label');
    textElements.forEach((el, index) => {
      const styles = window.getComputedStyle(el);
      const color = styles.color;
      const backgroundColor = styles.backgroundColor;
      
      if (color && backgroundColor && color !== 'rgba(0, 0, 0, 0)' && backgroundColor !== 'rgba(0, 0, 0, 0)') {
        // Convert to hex and check contrast (simplified)
        // In a real implementation, you'd need proper color conversion
        const meetsContrast = true; // Placeholder
        
        if (!meetsContrast) {
          issues.push({
            type: 'color-contrast',
            severity: 'error',
            element: `${el.tagName.toLowerCase()}[${index}]`,
            message: 'Insufficient color contrast',
            wcagReference: '1.4.3'
          });
        }
      }
    });

    // Check for keyboard accessibility
    const interactiveElements = element.querySelectorAll('button, a, input, select, textarea, [tabindex]');
    interactiveElements.forEach((el, index) => {
      const tabIndex = el.getAttribute('tabindex');
      if (tabIndex && parseInt(tabIndex) > 0) {
        issues.push({
          type: 'positive-tabindex',
          severity: 'warning',
          element: `${el.tagName.toLowerCase()}[${index}]`,
          message: 'Avoid positive tabindex values',
          wcagReference: '2.4.3'
        });
      }
    });

    return issues;
  },

  // Generate accessibility report
  generateReport: (element: HTMLElement): AccessibilityReport => {
    const issues = a11yTesting.auditElement(element);
    const errors = issues.filter(i => i.severity === 'error');
    const warnings = issues.filter(i => i.severity === 'warning');

    return {
      timestamp: Date.now(),
      totalIssues: issues.length,
      errors: errors.length,
      warnings: warnings.length,
      score: Math.max(0, 100 - (errors.length * 10) - (warnings.length * 5)),
      issues,
      recommendations: generateRecommendations(issues)
    };
  }
};

const generateRecommendations = (issues: AccessibilityIssue[]): string[] => {
  const recommendations: string[] = [];
  const issueTypes = [...new Set(issues.map(i => i.type))];

  issueTypes.forEach(type => {
    switch (type) {
      case 'missing-alt-text':
        recommendations.push('Add descriptive alt text to all images');
        break;
      case 'missing-form-label':
        recommendations.push('Ensure all form controls have accessible labels');
        break;
      case 'heading-hierarchy':
        recommendations.push('Maintain proper heading hierarchy (h1 → h2 → h3, etc.)');
        break;
      case 'color-contrast':
        recommendations.push('Improve color contrast to meet WCAG AA standards');
        break;
      case 'positive-tabindex':
        recommendations.push('Use tabindex="0" or tabindex="-1" instead of positive values');
        break;
    }
  });

  return recommendations;
};

// Type definitions
export interface AccessiblePalette {
  primary: string;
  variations: string[];
  accessible?: string[];
}

export interface AccessibilityIssue {
  type: string;
  severity: 'error' | 'warning' | 'info';
  element: string;
  message: string;
  wcagReference: string;
}

export interface AccessibilityReport {
  timestamp: number;
  totalIssues: number;
  errors: number;
  warnings: number;
  score: number;
  issues: AccessibilityIssue[];
  recommendations: string[];
}

export default {
  ariaUtils,
  keyboardUtils,
  colorUtils,
  a11yTesting,
  useAccessibleFocus,
  useAnnouncer,
  useKeyboardNavigation
};
