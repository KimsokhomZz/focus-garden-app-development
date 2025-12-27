import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ProgressCat } from './ProgressCat';

interface DraggableProgressCatProps {
  allTasksComplete: boolean;
  completedTasks: number;
  totalTasks: number;
  mood?: {
    emoji: string;
    word: string;
  } | null;
  className?: string;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function DraggableProgressCat({
  allTasksComplete,
  completedTasks,
  totalTasks,
  mood,
  className = '',
  containerRef
}: DraggableProgressCatProps) {
  // Load saved position from localStorage
  const [position, setPosition] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedPosition = localStorage.getItem('progress-cat-position');
      return savedPosition ? JSON.parse(savedPosition) : { x: 0 };
    }
    return { x: 0 };
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; initialX: number } | null>(null);
  const [hasDragged, setHasDragged] = useState(false);
  const dragTimeout = useRef<NodeJS.Timeout | null>(null);
  const catRef = useRef<HTMLDivElement>(null);

  // Calculate boundaries based on container width
  const getBoundaries = useCallback(() => {
    if (!containerRef.current || !catRef.current) {
      return { minX: 0, maxX: 0 };
    }

    const containerWidth = containerRef.current.offsetWidth;
    const catWidth = catRef.current.offsetWidth;
    
    // Allow movement within the container with some padding
    const padding = 16; // 16px padding from edges
    const minX = -(containerWidth / 2) + (catWidth / 2) + padding;
    const maxX = (containerWidth / 2) - (catWidth / 2) - padding;
    
    return { minX, maxX };
  }, [containerRef]);

  // Constrain position within boundaries
  const constrainPosition = useCallback((x: number) => {
    const { minX, maxX } = getBoundaries();
    return Math.max(minX, Math.min(maxX, x));
  }, [getBoundaries]);

  // Mouse events - only prepare for potential drag, don't start dragging immediately
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only prepare for dragging on left mouse button
    if (e.button !== 0) return;
    
    // Store initial drag information but don't start dragging yet
    setDragStart({
      x: e.clientX,
      initialX: position.x
    });
    setHasDragged(false);
    
    // Set a timeout to enable dragging after 150ms if mouse is still held down
    dragTimeout.current = setTimeout(() => {
      setIsDragging(true);
    }, 150);
  };

  // Touch events - only prepare for potential drag, don't start dragging immediately
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    
    // Store initial drag information but don't start dragging yet
    setDragStart({
      x: touch.clientX,
      initialX: position.x
    });
    setHasDragged(false);
    
    // Set a timeout to enable dragging after 150ms if touch is still held down
    dragTimeout.current = setTimeout(() => {
      setIsDragging(true);
    }, 150);
  };

  // Mouse move handler
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragStart) return;
    
    const deltaX = e.clientX - dragStart.x;
    const distance = Math.abs(deltaX);
    
    // If we've moved more than 8px, immediately enable dragging and mark as dragged
    if (distance > 8 && !hasDragged) {
      setHasDragged(true);
      setIsDragging(true);
      
      // Clear the timeout since we're now definitely dragging
      if (dragTimeout.current) {
        clearTimeout(dragTimeout.current);
        dragTimeout.current = null;
      }
      
      // Clear tooltip when actually dragging
      if (catRef.current) {
        const tooltipTimerRef = (catRef.current as any)._tooltipTimer;
        if (tooltipTimerRef) {
          clearTimeout(tooltipTimerRef);
          (catRef.current as any)._tooltipTimer = null;
        }
      }
    }
    
    // Only update position if we're actively dragging
    if (isDragging && hasDragged) {
      const newX = constrainPosition(dragStart.initialX + deltaX);
      setPosition({ x: newX });
    }
  }, [dragStart, isDragging, hasDragged, constrainPosition]);

  // Touch move handler
  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!dragStart) return;
    
    const touch = e.touches[0];
    const deltaX = touch.clientX - dragStart.x;
    const distance = Math.abs(deltaX);
    
    // If we've moved more than 8px, immediately enable dragging and mark as dragged
    if (distance > 8 && !hasDragged) {
      setHasDragged(true);
      setIsDragging(true);
      e.preventDefault(); // Only prevent default when actually dragging
      
      // Clear the timeout since we're now definitely dragging
      if (dragTimeout.current) {
        clearTimeout(dragTimeout.current);
        dragTimeout.current = null;
      }
      
      // Clear tooltip when actually dragging
      if (catRef.current) {
        const tooltipTimerRef = (catRef.current as any)._tooltipTimer;
        if (tooltipTimerRef) {
          clearTimeout(tooltipTimerRef);
          (catRef.current as any)._tooltipTimer = null;
        }
      }
    }
    
    // Only update position if we're actively dragging
    if (isDragging && hasDragged) {
      e.preventDefault();
      const newX = constrainPosition(dragStart.initialX + deltaX);
      setPosition({ x: newX });
    }
  }, [dragStart, isDragging, hasDragged, constrainPosition]);

  // End drag handlers with position saving
  const handleDragEnd = useCallback(() => {
    // Clear the drag timeout if it's still running
    if (dragTimeout.current) {
      clearTimeout(dragTimeout.current);
      dragTimeout.current = null;
    }
    
    // Save position to localStorage only if we actually dragged
    const shouldSave = hasDragged && isDragging;
    if (shouldSave) {
      localStorage.setItem('progress-cat-position', JSON.stringify(position));
    }
    
    // Reset all drag states
    setIsDragging(false);
    setHasDragged(false);
    setDragStart(null);
  }, [position, hasDragged, isDragging]);

  // Set up global event listeners only when we have drag start information
  useEffect(() => {
    if (dragStart) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleDragEnd);
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleDragEnd);

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleDragEnd);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [dragStart, handleMouseMove, handleTouchMove, handleDragEnd]);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (dragTimeout.current) {
        clearTimeout(dragTimeout.current);
      }
    };
  }, []);

  // Reset position when container size changes and ensure saved position is valid
  useEffect(() => {
    const handleResize = () => {
      setPosition(prev => {
        const constrainedPosition = { x: constrainPosition(prev.x) };
        // Save the constrained position
        localStorage.setItem('progress-cat-position', JSON.stringify(constrainedPosition));
        return constrainedPosition;
      });
    };

    // Validate initial position when component mounts
    if (containerRef.current) {
      const validatedPosition = { x: constrainPosition(position.x) };
      if (validatedPosition.x !== position.x) {
        setPosition(validatedPosition);
        localStorage.setItem('progress-cat-position', JSON.stringify(validatedPosition));
      }
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [constrainPosition, containerRef, position.x]);

  return (
    <div
      ref={catRef}
      className={`absolute -top-12 md:-top-16 lg:-top-20 z-30 overflow-visible select-none transition-transform ${
        isDragging && hasDragged ? 'duration-0 cursor-grabbing' : 'duration-300 ease-out cursor-pointer hover:cursor-grab'
      } ${className}`}
      style={{
        right: `calc(50% - ${position.x}px)`,
        transform: 'translateX(50%)',
        touchAction: 'none'
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    >
      <div className="relative overflow-visible">
        <ProgressCat 
          allTasksComplete={allTasksComplete}
          completedTasks={completedTasks}
          totalTasks={totalTasks}
          mood={mood}
          className={`overflow-visible ${isDragging && hasDragged ? 'pointer-events-none' : ''}`}
        />
      </div>
      
      {/* Visual drag indicator removed - no visible border when dragging */}
    </div>
  );
}