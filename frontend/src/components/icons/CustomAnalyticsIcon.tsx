import React from 'react';
import { BarChart3 } from 'lucide-react';

interface CustomAnalyticsIconProps {
  className?: string;
  isActive?: boolean;
}

export function CustomAnalyticsIcon({ className = "w-5 h-5", isActive = false }: CustomAnalyticsIconProps) {
  return (
    <div className="relative" style={{ overflow: 'visible' }}>
      {/* Large circular background that extends upward */}
      <div 
        className={`absolute rounded-full transition-all duration-300 shadow-lg ${
          isActive 
            ? 'bg-primary scale-110' 
            : 'bg-white border-2 border-gray-200 scale-100'
        }`}
        style={{
          width: '56px',
          height: '56px',
          top: '-28px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10
        }}
      />
      
      {/* Chart icon inside the circle */}
      <BarChart3
        className={`absolute transition-colors duration-300 ${
          isActive ? 'text-white' : 'text-gray-600'
        }`}
        size={24}
        style={{
          top: '-16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 11
        }}
      />
    </div>
  );
}