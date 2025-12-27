import React from 'react';

interface SprigProps {
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  className?: string;
}

// Base Sprig component - cute sprout mascot
function SprigBase({ size = 'md', animate = false, className = '', children }: SprigProps & { children: React.ReactNode }) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  return (
    <div 
      className={`
        ${sizeClasses[size]} 
        ${animate ? 'mascot-cheer-animation' : ''} 
        ${className}
        flex items-center justify-center
      `}
    >
      {children}
    </div>
  );
}

// Different Sprig expressions
export function SprigIdle({ size = 'md', animate = false, className = '' }: SprigProps) {
  return (
    <SprigBase size={size} animate={animate} className={className}>
      <div className="relative">
        {/* Body - green circle */}
        <div className="w-full h-full bg-primary rounded-full flex items-center justify-center relative">
          {/* Eyes */}
          <div className="flex gap-1 mb-1">
            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
          </div>
          
          {/* Sprout leaves on top */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-1">
              <div className="w-2 h-3 bg-accent rounded-full transform -rotate-12"></div>
              <div className="w-2 h-3 bg-accent rounded-full transform rotate-12"></div>
            </div>
          </div>
        </div>
      </div>
    </SprigBase>
  );
}

export function SprigCheer({ size = 'md', animate = true, className = '' }: SprigProps) {
  return (
    <SprigBase size={size} animate={animate} className={className}>
      <div className="relative">
        {/* Body - green circle */}
        <div className="w-full h-full bg-primary rounded-full flex items-center justify-center relative">
          {/* Happy eyes */}
          <div className="flex gap-1 mb-1">
            <div className="w-1.5 h-1 bg-white rounded-full"></div>
            <div className="w-1.5 h-1 bg-white rounded-full"></div>
          </div>
          
          {/* Happy mouth */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
            <div className="w-2 h-1 border-b-2 border-white rounded-full"></div>
          </div>
          
          {/* Excited sprout leaves */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-1">
              <div className="w-2 h-4 bg-accent rounded-full transform -rotate-20"></div>
              <div className="w-2 h-4 bg-accent rounded-full transform rotate-20"></div>
            </div>
          </div>
          
          {/* Sparkle effect when cheering */}
          {animate && (
            <>
              <div className="absolute -top-1 -right-1 w-1 h-1 bg-yellow-400 rounded-full animate-ping"></div>
              <div className="absolute -bottom-1 -left-1 w-1 h-1 bg-yellow-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
            </>
          )}
        </div>
      </div>
    </SprigBase>
  );
}

export function SprigFocus({ size = 'md', animate = false, className = '' }: SprigProps) {
  return (
    <SprigBase size={size} animate={animate} className={className}>
      <div className="relative">
        {/* Body - green circle */}
        <div className="w-full h-full bg-primary rounded-full flex items-center justify-center relative">
          {/* Focused eyes */}
          <div className="flex gap-1 mb-1">
            <div className="w-1 h-1.5 bg-white rounded-full"></div>
            <div className="w-1 h-1.5 bg-white rounded-full"></div>
          </div>
          
          {/* Concentrated mouth */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
            <div className="w-1 h-1 bg-white rounded-full"></div>
          </div>
          
          {/* Focused sprout leaves */}
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-1">
              <div className="w-2 h-3 bg-accent rounded-full transform -rotate-6"></div>
              <div className="w-2 h-3 bg-accent rounded-full transform rotate-6"></div>
            </div>
          </div>
          
          {/* Focus indicator */}
          {animate && (
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <div className="flex gap-0.5">
                <div className="w-0.5 h-1 bg-secondary rounded-full animate-pulse"></div>
                <div className="w-0.5 h-1 bg-secondary rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                <div className="w-0.5 h-1 bg-secondary rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SprigBase>
  );
}

export function SprigSleepy({ size = 'md', animate = false, className = '' }: SprigProps) {
  return (
    <SprigBase size={size} animate={animate} className={className}>
      <div className="relative">
        {/* Body - slightly dimmed green circle */}
        <div className="w-full h-full bg-primary/80 rounded-full flex items-center justify-center relative">
          {/* Sleepy eyes */}
          <div className="flex gap-1 mb-1">
            <div className="w-1.5 h-0.5 bg-white rounded-full"></div>
            <div className="w-1.5 h-0.5 bg-white rounded-full"></div>
          </div>
          
          {/* Droopy sprout leaves */}
          <div className="absolute -top-1 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-accent/70 rounded-full transform -rotate-30"></div>
              <div className="w-2 h-2 bg-accent/70 rounded-full transform rotate-30"></div>
            </div>
          </div>
          
          {/* Sleep Z's */}
          {animate && (
            <div className="absolute -top-4 -right-2">
              <div className="text-xs text-muted-foreground animate-pulse">z</div>
            </div>
          )}
        </div>
      </div>
    </SprigBase>
  );
}

// Export default as SprigIdle for convenience
export default SprigIdle;