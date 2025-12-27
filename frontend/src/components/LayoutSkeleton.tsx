import React from 'react';
import { ViewportSize } from './useResponsiveLayout';

interface LayoutSkeletonProps {
  viewportSize?: ViewportSize;
  activeTab?: string;
}

export function LayoutSkeleton({ viewportSize = 'mobile', activeTab = 'home' }: LayoutSkeletonProps) {
  const isMobile = viewportSize === 'mobile';
  const spacing = isMobile ? 'space-y-8' : 'space-y-6';

  // Different skeleton layouts based on the active tab
  const getSkeletonContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <>
            {/* Header skeleton */}
            <div className="layout-skeleton rounded-lg h-8 w-48" />
            
            {/* Task cards skeleton */}
            <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="layout-skeleton rounded-2xl h-32" />
              ))}
            </div>
            
            {/* Trackers skeleton */}
            <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div className="layout-skeleton rounded-2xl h-24" />
              <div className="layout-skeleton rounded-2xl h-24" />
            </div>
          </>
        );

      case 'analytics':
        return (
          <>
            <div className="layout-skeleton rounded-lg h-8 w-32" />
            <div className="layout-skeleton rounded-2xl h-48" />
            <div className={`grid gap-4 ${isMobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="layout-skeleton rounded-2xl h-20" />
              ))}
            </div>
          </>
        );

      case 'garden':
        return (
          <>
            <div className="layout-skeleton rounded-lg h-8 w-40" />
            <div className={`grid gap-6 ${isMobile ? 'grid-cols-2' : 'grid-cols-3 md:grid-cols-4 lg:grid-cols-6'}`}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="layout-skeleton rounded-2xl h-28" />
              ))}
            </div>
          </>
        );

      case 'focus':
        return (
          <>
            <div className="layout-skeleton rounded-lg h-8 w-36" />
            <div className="layout-skeleton rounded-3xl h-64" />
            <div className="layout-skeleton rounded-2xl h-32" />
          </>
        );

      default:
        return (
          <>
            <div className="layout-skeleton rounded-lg h-8 w-1/3" />
            <div className="layout-skeleton rounded-2xl h-32" />
            <div className="layout-skeleton rounded-2xl h-24" />
            <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div className="layout-skeleton rounded-2xl h-20" />
              <div className="layout-skeleton rounded-2xl h-20" />
            </div>
          </>
        );
    }
  };

  return (
    <div 
      className={`${spacing} animate-pulse`}
      role="status" 
      aria-label="Loading content..."
    >
      {getSkeletonContent()}
      
      {/* Screen reader announcement */}
      <div className="sr-only">
        Adapting layout for {viewportSize} view
      </div>
    </div>
  );
}

// Loading overlay component
interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
}

export function LoadingOverlay({ isVisible, message = "Adapting layout..." }: LoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div 
      className="absolute inset-0 z-20 viewport-loading-overlay rounded-2xl flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 text-muted-foreground">
        <div className="layout-loading-spinner" />
        <span className="layout-loading-text">{message}</span>
      </div>
    </div>
  );
}

// Staggered content wrapper for smooth entrance animations
interface StaggeredContentProps {
  children: React.ReactNode;
  isVisible: boolean;
  delay?: number;
}

export function StaggeredContent({ children, isVisible, delay = 0 }: StaggeredContentProps) {
  return (
    <div 
      className={`
        transition-all duration-500 ease-out
        ${isVisible 
          ? 'opacity-100 transform translate-y-0 scale-100' 
          : 'opacity-0 transform translate-y-4 scale-98'
        }
      `}
      style={{ 
        transitionDelay: `${delay}ms`,
        willChange: isVisible ? 'auto' : 'transform, opacity'
      }}
    >
      {children}
    </div>
  );
}