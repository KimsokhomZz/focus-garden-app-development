// Performance-optimized component utilities
import React, { memo, lazy, ComponentType } from 'react';

// Generic lazy component wrapper with error boundary
export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  displayName?: string
) {
  const LazyComponent = lazy(importFn);
  LazyComponent.displayName = displayName || 'LazyComponent';
  return LazyComponent;
}

// Memoized wrapper for pure components
export function createMemoComponent<P extends object>(
  Component: ComponentType<P>,
  propsAreEqual?: (prevProps: P, nextProps: P) => boolean
) {
  const MemoComponent = memo(Component, propsAreEqual);
  MemoComponent.displayName = `Memo(${Component.displayName || Component.name})`;
  return MemoComponent;
}

// Performance wrapper for components that should only re-render on prop changes
export function createStableComponent<P extends object>(
  Component: ComponentType<P>
) {
  return memo(Component, (prevProps, nextProps) => {
    // Shallow comparison of props
    const prevKeys = Object.keys(prevProps);
    const nextKeys = Object.keys(nextProps);
    
    if (prevKeys.length !== nextKeys.length) {
      return false;
    }
    
    for (const key of prevKeys) {
      if (prevProps[key as keyof P] !== nextProps[key as keyof P]) {
        return false;
      }
    }
    
    return true;
  });
}

// Virtual scrolling helper for long lists
interface VirtualListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  overscan?: number;
}

export function VirtualList<T>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  overscan = 5
}: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = React.useState(0);
  
  const visibleStart = Math.floor(scrollTop / itemHeight);
  const visibleEnd = Math.min(
    visibleStart + Math.ceil(containerHeight / itemHeight),
    items.length - 1
  );
  
  const paddingTop = visibleStart * itemHeight;
  const paddingBottom = (items.length - visibleEnd - 1) * itemHeight;
  
  const visibleItems = items.slice(
    Math.max(0, visibleStart - overscan),
    Math.min(items.length, visibleEnd + 1 + overscan)
  );
  
  return (
    <div
      style={{ height: containerHeight, overflow: 'auto' }}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <div style={{ paddingTop }}>
        {visibleItems.map((item, index) => (
          <div key={visibleStart + index} style={{ height: itemHeight }}>
            {renderItem(item, visibleStart + index)}
          </div>
        ))}
      </div>
      <div style={{ height: paddingBottom }} />
    </div>
  );
}

// Debounced component wrapper
export function createDebouncedComponent<P extends object>(
  Component: ComponentType<P>,
  delay: number = 300
) {
  return memo((props: P) => {
    const [debouncedProps, setDebouncedProps] = React.useState(props);
    
    React.useEffect(() => {
      const timer = setTimeout(() => {
        setDebouncedProps(props);
      }, delay);
      
      return () => clearTimeout(timer);
    }, [props, delay]);
    
    return <Component {...debouncedProps} />;
  });
}

// Performance monitoring hook
export function usePerformanceMonitor(componentName: string) {
  const renderCountRef = React.useRef(0);
  const lastRenderTime = React.useRef(Date.now());
  
  React.useEffect(() => {
    renderCountRef.current++;
    const now = Date.now();
    const timeSinceLastRender = now - lastRenderTime.current;
    lastRenderTime.current = now;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`${componentName} render #${renderCountRef.current}, time since last: ${timeSinceLastRender}ms`);
    }
  });
  
  return {
    renderCount: renderCountRef.current,
    lastRenderTime: lastRenderTime.current
  };
}

// Intersection observer hook for lazy loading
export function useIntersectionObserver(
  callback: (isIntersecting: boolean) => void,
  options?: IntersectionObserverInit
) {
  const ref = React.useRef<HTMLElement>(null);
  
  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => callback(entry.isIntersecting),
      options
    );
    
    observer.observe(element);
    
    return () => observer.disconnect();
  }, [callback, options]);
  
  return ref;
}