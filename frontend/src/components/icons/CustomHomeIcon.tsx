import React from 'react';
import grayHomeIcon from 'figma:asset/e13bd957ea05951f8b18213794cb9e0ecb6e58b3.png';
import greenHomeIcon from 'figma:asset/609fb1c76c4980186ab2f119ce4ad6b3905d4ed4.png';

interface CustomHomeIconProps {
  className?: string;
  isActive?: boolean;
}

export function CustomHomeIcon({ className = "w-5 h-5", isActive = false }: CustomHomeIconProps) {
  return (
    <img 
      src={isActive ? greenHomeIcon : grayHomeIcon}
      alt="Home"
      className={className}
      style={{
        filter: isActive ? 'none' : 'grayscale(0.2) opacity(0.7)'
      }}
    />
  );
}