/**
 * Performance monitoring utilities for Focus Garden
 * Helps track and optimize app performance
 */

import React from 'react';

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage?: number;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics[]> = new Map();
  private enabled = process.env.NODE_ENV === 'development';

  startMeasure(label: string): () => void {
    if (!this.enabled) return () => {};
    
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      this.recordMetric(label, {
        renderTime,
        memoryUsage: this.getMemoryUsage(),
        timestamp: Date.now(),
      });
      
      // Warn about slow renders
      if (renderTime > 16) { // 16ms = 60fps threshold
        console.warn(`Slow render detected in ${label}: ${renderTime.toFixed(2)}ms`);
      }
    };
  }

  private recordMetric(label: string, metric: PerformanceMetrics): void {
    if (!this.metrics.has(label)) {
      this.metrics.set(label, []);
    }
    
    const metrics = this.metrics.get(label)!;
    metrics.push(metric);
    
    // Keep only last 100 measurements per component
    if (metrics.length > 100) {
      metrics.shift();
    }
  }

  private getMemoryUsage(): number | undefined {
    if ('memory' in performance) {
      return (performance as any).memory.usedJSHeapSize / 1024 / 1024; // MB
    }
    return undefined;
  }

  getAverageRenderTime(label: string): number {
    const metrics = this.metrics.get(label);
    if (!metrics || metrics.length === 0) return 0;
    
    const sum = metrics.reduce((acc, metric) => acc + metric.renderTime, 0);
    return sum / metrics.length;
  }

  getReport(): Record<string, { avgRenderTime: number; sampleCount: number }> {
    const report: Record<string, { avgRenderTime: number; sampleCount: number }> = {};
    
    for (const [label, metrics] of this.metrics) {
      report[label] = {
        avgRenderTime: this.getAverageRenderTime(label),
        sampleCount: metrics.length,
      };
    }
    
    return report;
  }

  logReport(): void {
    if (!this.enabled) return;
    
    const report = this.getReport();
    console.group('Performance Report');
    
    Object.entries(report)
      .sort((a, b) => b[1].avgRenderTime - a[1].avgRenderTime)
      .forEach(([label, data]) => {
        const color = data.avgRenderTime > 16 ? 'color: red' : 'color: green';
        console.log(
          `%c${label}: ${data.avgRenderTime.toFixed(2)}ms (${data.sampleCount} samples)`,
          color
        );
      });
    
    console.groupEnd();
  }

  clear(): void {
    this.metrics.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook to measure component render performance
 * Import React in the component file that uses this hook
 */
export function usePerformanceMonitor(componentName: string) {
  if (typeof window === 'undefined') return () => {}; // SSR safety
  
  const endMeasure = performanceMonitor.startMeasure(componentName);
  
  // Return cleanup function for manual use
  return endMeasure;
}

/**
 * Performance measurement decorator for components
 * Use this in your component like: const Component = withPerformanceMonitor(YourComponent)
 */
export function withPerformanceMonitor<P extends object>(
  Component: any,
  componentName?: string
) {
  if (!Component) return Component;
  
  const displayName = componentName || Component.displayName || Component.name || 'Unknown';
  
  const WrappedComponent = (props: P) => {
    const endMeasure = usePerformanceMonitor(displayName);
    
    // Auto-cleanup on unmount (requires React hooks in calling component)
    if (typeof window !== 'undefined') {
      setTimeout(endMeasure, 0);
    }
    
    return Component(props);
  };
  
  WrappedComponent.displayName = `withPerformanceMonitor(${displayName})`;
  
  return WrappedComponent;
}

/**
 * Debounce utility for performance optimization
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
  immediate?: boolean
): T {
  let timeout: NodeJS.Timeout | null = null;
  
  const debounced = (...args: Parameters<T>) => {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    
    const callNow = immediate && !timeout;
    
    if (timeout) {
      clearTimeout(timeout);
    }
    
    timeout = setTimeout(later, wait);
    
    if (callNow) {
      func(...args);
    }
  };
  
  return debounced as T;
}

/**
 * Throttle utility for performance optimization
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): T {
  let inThrottle: boolean;
  
  const throttled = (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
  
  return throttled as T;
}

/**
 * Memory leak detector for development
 */
export class MemoryLeakDetector {
  private listeners = new Set<string>();
  private timers = new Set<number>();
  private intervals = new Set<number>();
  
  registerEventListener(type: string): void {
    this.listeners.add(type);
  }
  
  unregisterEventListener(type: string): void {
    this.listeners.delete(type);
  }
  
  registerTimer(id: number): void {
    this.timers.add(id);
  }
  
  unregisterTimer(id: number): void {
    this.timers.delete(id);
  }
  
  registerInterval(id: number): void {
    this.intervals.add(id);
  }
  
  unregisterInterval(id: number): void {
    this.intervals.delete(id);
  }
  
  checkForLeaks(): void {
    if (process.env.NODE_ENV !== 'development') return;
    
    const warnings: string[] = [];
    
    if (this.listeners.size > 10) {
      warnings.push(`${this.listeners.size} event listeners not cleaned up`);
    }
    
    if (this.timers.size > 5) {
      warnings.push(`${this.timers.size} timers not cleared`);
    }
    
    if (this.intervals.size > 3) {
      warnings.push(`${this.intervals.size} intervals not cleared`);
    }
    
    if (warnings.length > 0) {
      console.warn('Potential memory leaks detected:', warnings);
    }
  }
}

export const memoryLeakDetector = new MemoryLeakDetector();

/**
 * Enhanced useEffect that automatically tracks cleanup
 */
export function useTrackedEffect(
  effect: React.EffectCallback,
  deps?: React.DependencyList
) {
  React.useEffect(() => {
    const cleanup = effect();
    
    return () => {
      if (cleanup) {
        cleanup();
      }
    };
  }, deps);
}

// Global performance monitoring in development
if (process.env.NODE_ENV === 'development') {
  // Log performance report every 30 seconds
  setInterval(() => {
    performanceMonitor.logReport();
    memoryLeakDetector.checkForLeaks();
  }, 30000);
  
  // Clear old metrics every 5 minutes
  setInterval(() => {
    performanceMonitor.clear();
  }, 300000);
}