import { useState, useEffect, useCallback, useMemo } from 'react';

export type ViewportSize = 'mobile' | 'tablet' | 'desktop';

interface ResponsiveLayoutState {
  viewportSize: ViewportSize;
  isTransitioning: boolean;
  previousViewportSize: ViewportSize | null;
}

// Optimized responsive layout hook with performance improvements
export function useResponsiveLayout() {
  const [state, setState] = useState<ResponsiveLayoutState>({
    viewportSize: 'desktop',
    isTransitioning: false,
    previousViewportSize: null,
  });

  const getViewportSize = useCallback((): ViewportSize => {
    const width = window.innerWidth;
    if (width < 640) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  }, []);

  const handleResize = useCallback(() => {
    const newSize = getViewportSize();
    
    if (newSize !== state.viewportSize) {
      setState(prev => ({
        viewportSize: newSize,
        isTransitioning: false,
        previousViewportSize: prev.viewportSize,
      }));
    }
  }, [state.viewportSize, getViewportSize]);

  useEffect(() => {
    // Initial setup
    const initialSize = getViewportSize();
    setState(prev => ({
      ...prev,
      viewportSize: initialSize,
    }));

    // Throttled resize listener for better performance
    let timeoutId: NodeJS.Timeout;
    let rafId: number;
    
    const throttledResize = () => {
      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(handleResize, 50); // Faster response for better UX
      });
    };

    window.addEventListener('resize', throttledResize, { passive: true });
    
    return () => {
      window.removeEventListener('resize', throttledResize);
      clearTimeout(timeoutId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [getViewportSize, handleResize]);

  // Memoized helper functions for better performance
  const { isMobile, isTablet, isDesktop } = useMemo(() => ({
    isMobile: state.viewportSize === 'mobile',
    isTablet: state.viewportSize === 'tablet',
    isDesktop: state.viewportSize === 'desktop'
  }), [state.viewportSize]);
  
  const getLayoutClasses = useCallback(() => {    
    switch (state.viewportSize) {
      case 'mobile':
        return `px-3 pt-12 pb-24 safe-area-pb`;
      case 'tablet':
        return `ml-16 px-8 pt-12 pb-8`;
      case 'desktop':
        return `ml-64 px-8 pt-12 pb-8`;
    }
  }, [state.viewportSize]);

  const getContentSpacing = useCallback(() => {
    return isMobile ? 'space-y-8' : 'space-y-6';
  }, [isMobile]);

  const getGridClasses = useCallback(() => {
    switch (state.viewportSize) {
      case 'mobile':
        return 'grid grid-cols-1 gap-8';
      case 'tablet':
        return 'grid grid-cols-2 gap-6';
      case 'desktop':
        return 'grid grid-cols-3 gap-4';
    }
  }, [state.viewportSize]);

  return useMemo(() => ({
    ...state,
    isMobile,
    isTablet,
    isDesktop,
    getLayoutClasses,
    getContentSpacing,
    getGridClasses,
  }), [state, isMobile, isTablet, isDesktop, getLayoutClasses, getContentSpacing, getGridClasses]);
}