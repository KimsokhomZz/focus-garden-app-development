import React from 'react';
import grayFocusIcon from 'figma:asset/5a2149837be87b31794b087eced764be87cbac8d.png';
import greenFocusIcon from 'figma:asset/8829d2c6481a66b3bf1c9615e455d8e9bf10ae16.png';

interface CustomFocusIconProps {
  className?: string;
  isActive?: boolean;
}

export function CustomFocusIcon({ className = "w-5 h-5", isActive = false }: CustomFocusIconProps) {
  return (
    <img 
      src={isActive ? greenFocusIcon : grayFocusIcon}
      alt="Focus"
      className={className}
      style={{
        filter: isActive ? 'none' : 'grayscale(0.2) opacity(0.7)'
      }}
    />
  );
}