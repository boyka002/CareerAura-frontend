// Performance optimization utilities and monitoring

import React, { useEffect, useRef, useState, useCallback, lazy, Suspense, type ComponentType, createElement } from 'react';

// Performance monitoring utilities
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetric[] = [];
  private observers: PerformanceObserver[] = [];

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  startMonitoring(): void {
    // Monitor navigation timing
    if ('performance' in window && 'getEntriesByType' in performance) {
      this.monitorNavigationTiming();
      this.monitorResourceTiming();
      this.monitorLargestContentfulPaint();
      this.monitorFirstInputDelay();
      this.monitorCumulativeLayoutShift();
    }
  }

  private monitorNavigationTiming(): void {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      this.addMetric({
        name: 'Page Load Time',
        value: navigation.loadEventEnd - navigation.fetchStart,
        unit: 'ms',
        timestamp: Date.now(),
        type: 'navigation'
      });

      this.addMetric({
        name: 'DOM Content Loaded',
        value: navigation.domContentLoadedEventEnd - navigation.fetchStart,
        unit: 'ms',
        timestamp: Date.now(),
        type: 'navigation'
      });

      this.addMetric({
        name: 'First Byte',
        value: navigation.responseStart - navigation.fetchStart,
        unit: 'ms',
        timestamp: Date.now(),
        type: 'navigation'
      });
    }
  }

  private monitorResourceTiming(): void {
    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
    const totalSize = resources.reduce((sum, resource) => {
      return sum + (resource.transferSize || 0);
    }, 0);

    this.addMetric({
      name: 'Total Resource Size',
      value: totalSize,
      unit: 'bytes',
      timestamp: Date.now(),
      type: 'resource'
    });

    // Monitor slow resources
    const slowResources = resources.filter(resource => resource.duration > 1000);
    if (slowResources.length > 0) {
      this.addMetric({
        name: 'Slow Resources Count',
        value: slowResources.length,
        unit: 'count',
        timestamp: Date.now(),
        type: 'resource',
        details: slowResources.map(r => ({ name: r.name, duration: r.duration }))
      });
    }
  }

  private monitorLargestContentfulPaint(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        
        this.addMetric({
          name: 'Largest Contentful Paint',
          value: lastEntry.startTime,
          unit: 'ms',
          timestamp: Date.now(),
          type: 'web-vitals'
        });
      });

      try {
        observer.observe({ entryTypes: ['largest-contentful-paint'] });
        this.observers.push(observer);
      } catch (e) {
        console.warn('LCP monitoring not supported');
      }
    }
  }

  private monitorFirstInputDelay(): void {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          this.addMetric({
            name: 'First Input Delay',
            value: entry.processingStart - entry.startTime,
            unit: 'ms',
            timestamp: Date.now(),
            type: 'web-vitals'
          });
        });
      });

      try {
        observer.observe({ entryTypes: ['first-input'] });
        this.observers.push(observer);
      } catch (e) {
        console.warn('FID monitoring not supported');
      }
    }
  }

  private monitorCumulativeLayoutShift(): void {
    if ('PerformanceObserver' in window) {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        });

        this.addMetric({
          name: 'Cumulative Layout Shift',
          value: clsValue,
          unit: 'score',
          timestamp: Date.now(),
          type: 'web-vitals'
        });
      });

      try {
        observer.observe({ entryTypes: ['layout-shift'] });
        this.observers.push(observer);
      } catch (e) {
        console.warn('CLS monitoring not supported');
      }
    }
  }

  private addMetric(metric: PerformanceMetric): void {
    this.metrics.push(metric);
    
    // Keep only last 100 metrics to prevent memory leaks
    if (this.metrics.length > 100) {
      this.metrics = this.metrics.slice(-100);
    }

    // Log performance issues
    this.checkPerformanceThresholds(metric);
  }

  private checkPerformanceThresholds(metric: PerformanceMetric): void {
    const thresholds = {
      'Page Load Time': 3000,
      'DOM Content Loaded': 2000,
      'First Byte': 800,
      'Largest Contentful Paint': 2500,
      'First Input Delay': 100,
      'Cumulative Layout Shift': 0.1
    };

    const threshold = thresholds[metric.name as keyof typeof thresholds];
    if (threshold && metric.value > threshold) {
      console.warn(`Performance threshold exceeded: ${metric.name} = ${metric.value}${metric.unit} (threshold: ${threshold}${metric.unit})`);
    }
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  getMetricsByType(type: string): PerformanceMetric[] {
    return this.metrics.filter(m => m.type === type);
  }

  generateReport(): PerformanceReport {
    const now = Date.now();
    const recentMetrics = this.metrics.filter(m => now - m.timestamp < 300000); // Last 5 minutes

    return {
      timestamp: now,
      metrics: recentMetrics,
      summary: this.generateSummary(recentMetrics),
      recommendations: this.generateRecommendations(recentMetrics)
    };
  }

  private generateSummary(metrics: PerformanceMetric[]): PerformanceSummary {
    const webVitals = metrics.filter(m => m.type === 'web-vitals');
    const navigation = metrics.filter(m => m.type === 'navigation');
    
    return {
      totalMetrics: metrics.length,
      webVitalsScore: this.calculateWebVitalsScore(webVitals),
      averageLoadTime: this.getAverageValue(navigation, 'Page Load Time'),
      slowestResource: this.getSlowestResource(metrics),
      memoryUsage: this.getMemoryUsage()
    };
  }

  private calculateWebVitalsScore(webVitals: PerformanceMetric[]): number {
    // Simplified scoring based on Google's thresholds
    let score = 100;
    
    webVitals.forEach(metric => {
      switch (metric.name) {
        case 'Largest Contentful Paint':
          if (metric.value > 4000) score -= 30;
          else if (metric.value > 2500) score -= 15;
          break;
        case 'First Input Delay':
          if (metric.value > 300) score -= 30;
          else if (metric.value > 100) score -= 15;
          break;
        case 'Cumulative Layout Shift':
          if (metric.value > 0.25) score -= 30;
          else if (metric.value > 0.1) score -= 15;
          break;
      }
    });

    return Math.max(0, score);
  }

  private getAverageValue(metrics: PerformanceMetric[], name: string): number {
    const filtered = metrics.filter(m => m.name === name);
    if (filtered.length === 0) return 0;
    return filtered.reduce((sum, m) => sum + m.value, 0) / filtered.length;
  }

  private getSlowestResource(metrics: PerformanceMetric[]): string | null {
    const resourceMetrics = metrics.filter(m => m.type === 'resource' && m.details);
    if (resourceMetrics.length === 0) return null;

    let slowest = { name: '', duration: 0 };
    resourceMetrics.forEach(metric => {
      if (metric.details) {
        metric.details.forEach((detail: any) => {
          if (detail.duration > slowest.duration) {
            slowest = detail;
          }
        });
      }
    });

    return slowest.name || null;
  }

  private getMemoryUsage(): number {
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize;
    }
    return 0;
  }

  private generateRecommendations(metrics: PerformanceMetric[]): string[] {
    const recommendations: string[] = [];
    
    const loadTime = this.getAverageValue(metrics.filter(m => m.type === 'navigation'), 'Page Load Time');
    if (loadTime > 3000) {
      recommendations.push('Consider optimizing images and reducing bundle size to improve load times');
    }

    const lcp = metrics.find(m => m.name === 'Largest Contentful Paint');
    if (lcp && lcp.value > 2500) {
      recommendations.push('Optimize largest contentful paint by preloading critical resources');
    }

    const cls = metrics.find(m => m.name === 'Cumulative Layout Shift');
    if (cls && cls.value > 0.1) {
      recommendations.push('Reduce layout shifts by specifying image dimensions and avoiding dynamic content insertion');
    }

    const memoryUsage = this.getMemoryUsage();
    if (memoryUsage > 50 * 1024 * 1024) { // 50MB
      recommendations.push('High memory usage detected. Consider implementing code splitting and lazy loading');
    }

    return recommendations;
  }

  cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.metrics = [];
  }
}

// React hooks for performance monitoring
export const usePerformanceMonitor = () => {
  const monitor = useRef(PerformanceMonitor.getInstance());
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);

  useEffect(() => {
    monitor.current.startMonitoring();
    
    const interval = setInterval(() => {
      setMetrics(monitor.current.getMetrics());
    }, 5000);

    return () => {
      clearInterval(interval);
      monitor.current.cleanup();
    };
  }, []);

  return {
    metrics,
    generateReport: () => monitor.current.generateReport(),
    getMetricsByType: (type: string) => monitor.current.getMetricsByType(type)
  };
};

// Hook for measuring component render performance
export const useRenderPerformance = (componentName: string) => {
  const renderCount = useRef(0);
  const renderTimes = useRef<number[]>([]);

  useEffect(() => {
    const startTime = performance.now();
    renderCount.current += 1;

    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      renderTimes.current.push(renderTime);

      // Keep only last 10 render times
      if (renderTimes.current.length > 10) {
        renderTimes.current = renderTimes.current.slice(-10);
      }

      // Log slow renders
      if (renderTime > 16) { // 60fps threshold
        console.warn(`Slow render detected in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    };
  });

  return {
    renderCount: renderCount.current,
    averageRenderTime: renderTimes.current.length > 0 
      ? renderTimes.current.reduce((a, b) => a + b, 0) / renderTimes.current.length 
      : 0,
    lastRenderTime: renderTimes.current[renderTimes.current.length - 1] || 0
  };
};

// Hook for debouncing expensive operations
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Hook for throttling frequent operations
export const useThrottle = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const lastRun = useRef(Date.now());

  return useCallback(
    ((...args) => {
      if (Date.now() - lastRun.current >= delay) {
        callback(...args);
        lastRun.current = Date.now();
      }
    }) as T,
    [callback, delay]
  );
};

// Lazy loading utilities
export const createLazyComponent = <P extends object>(
  importFunc: () => Promise<{ default: ComponentType<P> }>,
  Fallback?: ComponentType<any>
) => {
  const LazyComponent = lazy(importFunc);

  return (props: P) =>
    createElement(
      Suspense as any,
      { fallback: Fallback ? createElement(Fallback) : createElement('div', null, 'Loading...') },
      createElement(LazyComponent as any, { ...props })
    );
};

// Bundle analysis utilities
export const bundleAnalysis = {
  measureBundleSize: async (): Promise<BundleInfo> => {
    const response = await fetch('/_next/static/chunks/pages/_app.js');
    const text = await response.text();
    
    return {
      size: new Blob([text]).size,
      gzipSize: await estimateGzipSize(text),
      chunks: await getChunkInfo()
    };
  },

  identifyLargeModules: (threshold: number = 100000): string[] => {
    // This would need to be implemented with webpack-bundle-analyzer data
    return [];
  }
};

// Helper functions
const estimateGzipSize = async (text: string): Promise<number> => {
  // Rough estimation - in production, use actual gzip compression
  return Math.floor(text.length * 0.3);
};

const getChunkInfo = async (): Promise<ChunkInfo[]> => {
  // This would need to be implemented with build-time analysis
  return [];
};

// Type definitions
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  type: 'navigation' | 'resource' | 'web-vitals' | 'custom';
  details?: any;
}

export interface PerformanceReport {
  timestamp: number;
  metrics: PerformanceMetric[];
  summary: PerformanceSummary;
  recommendations: string[];
}

export interface PerformanceSummary {
  totalMetrics: number;
  webVitalsScore: number;
  averageLoadTime: number;
  slowestResource: string | null;
  memoryUsage: number;
}

export interface BundleInfo {
  size: number;
  gzipSize: number;
  chunks: ChunkInfo[];
}

export interface ChunkInfo {
  name: string;
  size: number;
  modules: string[];
}

export default PerformanceMonitor;
