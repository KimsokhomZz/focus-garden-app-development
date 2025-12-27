import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';

interface ProgressCatProps {
  allTasksComplete: boolean;
  completedTasks: number;
  totalTasks: number;
  mood?: {
    emoji: string;
    word: string;
  } | null;
  className?: string;
}

export function ProgressCat({ 
  allTasksComplete, 
  completedTasks, 
  totalTasks, 
  mood,
  className = '' 
}: ProgressCatProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [shouldBlink, setShouldBlink] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ position: 'bottom', align: 'center' });
  const catRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Calculate optimal tooltip position - simplified approach
  const calculateTooltipPosition = useCallback(() => {
    if (!catRef.current) return;

    const catRect = catRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const isMobile = window.innerWidth < 768;
    
    // Always prefer bottom position for short tooltips
    let position = 'bottom';
    let align = 'center';
    
    // Simplified positioning logic based on cat position
    const safeMargin = isMobile ? 16 : 20;
    const estimatedTooltipWidth = isMobile ? 200 : 250; // Estimate tooltip width
    
    // Check horizontal overflow
    const tooltipLeft = catRect.left + (catRect.width / 2) - (estimatedTooltipWidth / 2);
    const tooltipRight = tooltipLeft + estimatedTooltipWidth;
    
    if (tooltipLeft < safeMargin) {
      align = 'left';
    } else if (tooltipRight > viewportWidth - safeMargin) {
      align = 'right';
    }
    
    // Check if we need to show tooltip on top
    const estimatedTooltipHeight = 40; // Estimate tooltip height
    const tooltipGap = isMobile ? 16 : 20;
    const tooltipBottom = catRect.bottom + tooltipGap + estimatedTooltipHeight;
    
    if (tooltipBottom > viewportHeight - 10) {
      const tooltipTop = catRect.top - tooltipGap - estimatedTooltipHeight;
      if (tooltipTop > safeMargin) {
        position = 'top';
      }
    }
    
    setTooltipPosition({ position, align });
  }, []);

  // Update tooltip position when showing tooltip
  useEffect(() => {
    if (showTooltip) {
      // Calculate position immediately, no need to wait for DOM
      calculateTooltipPosition();
    }
  }, [showTooltip, calculateTooltipPosition]);

  // Random blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setShouldBlink(true);
      setTimeout(() => setShouldBlink(false), 200);
    }, Math.random() * 3000 + 2000); // Random blink every 2-5 seconds

    return () => clearInterval(blinkInterval);
  }, []);
  
  // Determine cat state based on progress and mood
  const getCatState = () => {
    const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) : 0;
    const moodValue = mood?.word.toLowerCase() || 'neutral';
    
    // All tasks complete
    if (allTasksComplete) {
      if (['happy', 'great', 'amazing', 'excellent', 'fantastic'].includes(moodValue)) {
        return 'celebrating'; // Happy green cat
      }
      return 'accomplished'; // Satisfied cat
    }
    
    // Good progress (more than 50%)
    if (progressPercent > 0.5) {
      return 'motivated'; // Energetic orange cat
    }
    
    // Good mood but tasks remaining
    if (['happy', 'great', 'amazing', 'excellent', 'fantastic', 'good'].includes(moodValue)) {
      return 'motivated'; // Energetic orange cat
    }
    
    // Bad mood
    if (['sad', 'terrible', 'awful', 'angry', 'frustrated', 'stressed'].includes(moodValue)) {
      return 'sad'; // Gentle blue cat
    }
    
    // No tasks started
    if (progressPercent === 0) {
      return 'sleepy'; // Cozy purple cat
    }
    
    // Default neutral state
    return 'neutral'; // Calm gray cat
  };

  const catState = getCatState();
  
  const getCatStyle = () => {
    switch (catState) {
      case 'celebrating':
        return {
          bodyColor: '#8FD694',
          bodyGradient: 'linear-gradient(135deg, #8FD694 0%, #2BD89A 100%)',
          accentColor: '#2BD89A',
          shadowColor: 'rgba(45, 216, 154, 0.4)',
          eyeStyle: 'happy',
          extraElements: 'sparkles',
          animation: 'celebrating'
        };
      case 'accomplished':
        return {
          bodyColor: '#8FD694',
          bodyGradient: 'linear-gradient(135deg, #8FD694 0%, #34D399 100%)',
          accentColor: '#2BD89A',
          shadowColor: 'rgba(45, 216, 154, 0.3)',
          eyeStyle: 'content',
          extraElements: 'hearts',
          animation: 'gentle'
        };
      case 'motivated':
        return {
          bodyColor: '#FEB266',
          bodyGradient: 'linear-gradient(135deg, #FEB266 0%, #F59E0B 100%)',
          accentColor: '#F59E0B',
          shadowColor: 'rgba(245, 158, 11, 0.3)',
          eyeStyle: 'excited',
          extraElements: 'energy',
          animation: 'energetic'
        };
      case 'sad':
        return {
          bodyColor: '#93C5FD',
          bodyGradient: 'linear-gradient(135deg, #93C5FD 0%, #60A5FA 100%)',
          accentColor: '#3B82F6',
          shadowColor: 'rgba(59, 130, 246, 0.3)',
          eyeStyle: 'sad',
          extraElements: 'tear',
          animation: 'gentle'
        };
      case 'sleepy':
        return {
          bodyColor: '#C4B5FD',
          bodyGradient: 'linear-gradient(135deg, #C4B5FD 0%, #A78BFA 100%)',
          accentColor: '#8C7BFF',
          shadowColor: 'rgba(140, 123, 255, 0.3)',
          eyeStyle: 'sleepy',
          extraElements: 'zzz',
          animation: 'sleepy'
        };
      default: // neutral
        return {
          bodyColor: '#D1D5DB',
          bodyGradient: 'linear-gradient(135deg, #D1D5DB 0%, #9CA3AF 100%)',
          accentColor: '#6B7280',
          shadowColor: 'rgba(107, 114, 128, 0.3)',
          eyeStyle: 'normal',
          extraElements: 'none',
          animation: 'calm'
        };
    }
  };

  const style = getCatStyle();

  const getAnimationVariants = () => {
    const baseVariants = {
      initial: { scale: 1, rotate: 0, y: 0 },
      hover: { 
        scale: 1.05, 
        y: -2,
        transition: { 
          scale: { duration: 0.3 },
          y: { duration: 0.3 }
        }
      },
      click: { 
        scale: 0.95, 
        transition: { duration: 0.1 }
      }
    };

    switch (style.animation) {
      case 'celebrating':
        return {
          ...baseVariants,
          animate: {
            scale: [1, 1.05, 1],
            rotate: [0, -3, 3, 0],
            y: [0, -2, 0],
            transition: {
              duration: 0.8,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }
        };
      case 'energetic':
        return {
          ...baseVariants,
          animate: {
            scale: [1, 1.02, 1],
            rotate: [0, -1, 1, 0],
            y: [0, -1, 0],
            transition: {
              duration: 0.6,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }
        };
      case 'sleepy':
        return {
          ...baseVariants,
          animate: {
            scale: [1, 1.01, 1],
            rotate: [0, 0.5, -0.5, 0],
            transition: {
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }
        };
      case 'gentle':
        return {
          ...baseVariants,
          animate: {
            scale: [1, 1.01, 1],
            y: [0, -0.5, 0],
            transition: {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }
        };
      default:
        return {
          ...baseVariants,
          animate: {
            scale: [1, 1.005, 1],
            transition: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }
        };
    }
  };

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    setIsClicked(true);
    
    // Clear any existing tooltip timer
    if (tooltipTimerRef.current) {
      clearTimeout(tooltipTimerRef.current);
      tooltipTimerRef.current = null;
    }
    
    // Show tooltip and set 5-second timer
    setShowTooltip(true);
    
    tooltipTimerRef.current = setTimeout(() => {
      setShowTooltip(false);
      tooltipTimerRef.current = null;
    }, 5000);
    
    setTimeout(() => setIsClicked(false), 150);
  };

  // Hide tooltip when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(event.target as Node)) {
        setShowTooltip(false);
        // Clear the auto-hide timer when manually hiding
        if (tooltipTimerRef.current) {
          clearTimeout(tooltipTimerRef.current);
          tooltipTimerRef.current = null;
        }
      }
    };

    if (showTooltip) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showTooltip]);

  // Clean up timer on component unmount
  useEffect(() => {
    return () => {
      if (tooltipTimerRef.current) {
        clearTimeout(tooltipTimerRef.current);
      }
    };
  }, []);

  // Get tooltip positioning classes for short single-line tooltips
  const getTooltipClasses = () => {
    const isMobile = window.innerWidth < 768;
    const baseClasses = `absolute bg-black/95 text-white text-xs md:text-sm px-3 py-2 rounded-lg z-[9999] progress-cat-tooltip shadow-xl border border-white/10 backdrop-blur-sm whitespace-nowrap ${isMobile ? 'mobile' : ''}`;
    
    let positionClasses = "";
    let transformClasses = "";
    
    // Compact vertical positioning for short tooltips
    if (tooltipPosition.position === 'top') {
      positionClasses += " -top-12 md:-top-14";
    } else {
      positionClasses += " -bottom-12 md:-bottom-14";
    }
    
    // Horizontal positioning and alignment
    if (tooltipPosition.align === 'left') {
      positionClasses += " left-0";
      transformClasses = "";
    } else if (tooltipPosition.align === 'right') {
      positionClasses += " right-0";
      transformClasses = "";
    } else {
      positionClasses += " left-1/2";
      transformClasses = " -translate-x-1/2";
    }
    
    return `${baseClasses}${positionClasses} transform${transformClasses}`;
  };

  // Get short tooltip content based on cat state
  const getTooltipContent = () => {
    const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const remaining = totalTasks - completedTasks;
    
    switch (catState) {
      case 'celebrating':
        return `🎉 Amazing! All ${totalTasks} task${totalTasks === 1 ? '' : 's'} complete!`;
      
      case 'accomplished':
        return `✨ Great job finishing everything today!`;
      
      case 'motivated':
        if (remaining === 1) {
          return `💪 Almost there! Just 1 task left to go!`;
        } else if (remaining > 1) {
          return `💪 Keep going! ${remaining} tasks remaining.`;
        } else {
          return `💪 You're ready to tackle your day!`;
        }
      
      case 'sad':
        if (completedTasks > 0) {
          return `💙 Take it easy - you've done ${completedTasks} already.`;
        } else {
          return `💙 Be gentle with yourself today.`;
        }
      
      case 'sleepy':
        if (totalTasks === 0) {
          return `😴 Ready to add some tasks for today?`;
        } else if (completedTasks === 0) {
          return `😴 ${totalTasks} task${totalTasks === 1 ? '' : 's'} waiting when you're ready.`;
        } else {
          return `😴 Nice progress - ${completedTasks} of ${totalTasks} done.`;
        }
      
      case 'neutral':
      default:
        if (totalTasks === 0) {
          return `👋 Hi! Let's add some tasks to get started.`;
        } else if (completedTasks === 0) {
          return `👋 Ready to start on ${totalTasks} task${totalTasks === 1 ? '' : 's'}?`;
        } else {
          return `👋 Great progress! ${completedTasks}/${totalTasks} complete (${progressPercent}%).`;
        }
    }
  };

  return (
    <motion.div 
      ref={catRef}
      className={`relative flex items-center justify-center cursor-pointer select-none group ${className}`}
      onClick={handleClick}
      variants={getAnimationVariants()}
      initial="initial"
      animate={isClicked ? "click" : "animate"}
      whileHover="hover"
      whileTap="click"
      title="Click me for status!"
    >
      {/* Enhanced layered shadows for depth */}
      <div 
        className="absolute inset-0 rounded-full opacity-20 blur-2xl scale-150"
        style={{ background: style.shadowColor }}
      />
      <div 
        className="absolute inset-0 bg-white rounded-full shadow-2xl scale-125 opacity-60"
      />
      <div 
        className="absolute inset-0 bg-white/80 rounded-full shadow-lg scale-110"
      />
      
      {/* Click indicator removed - no visible border on interaction */}
      
      {/* Main Cat Container - Much Larger */}
      <div 
        className="relative w-24 h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-full z-10 overflow-visible"
        style={{ 
          background: style.bodyGradient,
          boxShadow: `inset 0 2px 8px rgba(255, 255, 255, 0.3), 0 8px 32px ${style.shadowColor}`
        }}
      >
        {/* Enhanced Cat Ears */}
        <div className="absolute -top-4 md:-top-5 lg:-top-6 left-1/2 transform -translate-x-1/2 flex gap-3 md:gap-4">
          <motion.div 
            className="w-4 h-6 md:w-5 md:h-7 lg:w-6 lg:h-8 rounded-full transform -rotate-12"
            style={{ 
              background: style.bodyGradient,
              boxShadow: `inset 0 1px 4px rgba(255, 255, 255, 0.2)`
            }}
            animate={{ rotate: -12 }}
            transition={{ duration: 0.3 }}
          />
          <motion.div 
            className="w-4 h-6 md:w-5 md:h-7 lg:w-6 lg:h-8 rounded-full transform rotate-12"
            style={{ 
              background: style.bodyGradient,
              boxShadow: `inset 0 1px 4px rgba(255, 255, 255, 0.2)`
            }}
            animate={{ rotate: 12 }}
            transition={{ duration: 0.3 }}
          />
        </div>
        
        {/* Enhanced Inner Ears */}
        <div className="absolute -top-3 md:-top-4 lg:-top-5 left-1/2 transform -translate-x-1/2 flex gap-3 md:gap-4">
          <div 
            className="w-2 h-3 md:w-2.5 md:h-4 lg:w-3 lg:h-5 rounded-full transform -rotate-12"
            style={{ backgroundColor: style.accentColor }}
          />
          <div 
            className="w-2 h-3 md:w-2.5 md:h-4 lg:w-3 lg:h-5 rounded-full transform rotate-12"
            style={{ backgroundColor: style.accentColor }}
          />
        </div>

        {/* Enhanced Cat Eyes with Blinking */}
        <motion.div 
          className="absolute top-6 md:top-7 lg:top-8 left-1/2 transform -translate-x-1/2 flex gap-3 md:gap-4"
          animate={{ scaleY: shouldBlink ? 0.1 : 1 }}
          transition={{ duration: 0.1 }}
        >
          {style.eyeStyle === 'happy' && (
            <>
              <div className="w-4 h-2 md:w-5 md:h-2.5 lg:w-6 lg:h-3 bg-black rounded-full transform rotate-12" />
              <div className="w-4 h-2 md:w-5 md:h-2.5 lg:w-6 lg:h-3 bg-black rounded-full transform -rotate-12" />
            </>
          )}
          {style.eyeStyle === 'excited' && (
            <>
              <div className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-2.5 h-2.5 md:w-3 md:h-3 lg:w-3.5 lg:h-3.5 bg-black rounded-full mt-1 ml-1 relative">
                  <div className="absolute top-0.5 left-0.5 w-1 h-1 bg-white rounded-full" />
                </div>
              </div>
              <div className="w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-2.5 h-2.5 md:w-3 md:h-3 lg:w-3.5 lg:h-3.5 bg-black rounded-full mt-1 ml-1 relative">
                  <div className="absolute top-0.5 left-0.5 w-1 h-1 bg-white rounded-full" />
                </div>
              </div>
            </>
          )}
          {style.eyeStyle === 'content' && (
            <>
              <div className="w-4 h-3 md:w-5 md:h-4 lg:w-6 lg:h-5 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-1.5 h-1 md:w-2 md:h-1 lg:w-2.5 lg:h-1.5 bg-black rounded-full mt-1.5 md:mt-2 lg:mt-2.5 ml-1.5 md:ml-2 lg:ml-2" />
              </div>
              <div className="w-4 h-3 md:w-5 md:h-4 lg:w-6 lg:h-5 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-1.5 h-1 md:w-2 md:h-1 lg:w-2.5 lg:h-1.5 bg-black rounded-full mt-1.5 md:mt-2 lg:mt-2.5 ml-1.5 md:ml-2 lg:ml-2" />
              </div>
            </>
          )}
          {style.eyeStyle === 'sad' && (
            <>
              <div className="w-3 h-4 md:w-4 md:h-5 lg:w-5 lg:h-6 bg-white rounded-full border-2 border-black/20 transform -rotate-12 shadow-inner">
                <div className="w-1 h-1.5 md:w-1.5 md:h-2 lg:w-2 lg:h-2.5 bg-black rounded-full mt-2 md:mt-2.5 lg:mt-3 ml-1 md:ml-1.5 lg:ml-2" />
              </div>
              <div className="w-3 h-4 md:w-4 md:h-5 lg:w-5 lg:h-6 bg-white rounded-full border-2 border-black/20 transform rotate-12 shadow-inner">
                <div className="w-1 h-1.5 md:w-1.5 md:h-2 lg:w-2 lg:h-2.5 bg-black rounded-full mt-2 md:mt-2.5 lg:mt-3 ml-1 md:ml-1.5 lg:ml-2" />
              </div>
            </>
          )}
          {style.eyeStyle === 'sleepy' && (
            <>
              <div className="w-4 h-1 md:w-5 md:h-1 lg:w-6 lg:h-1.5 bg-black rounded-full" />
              <div className="w-4 h-1 md:w-5 md:h-1 lg:w-6 lg:h-1.5 bg-black rounded-full" />
            </>
          )}
          {style.eyeStyle === 'normal' && (
            <>
              <div className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-1 h-1 md:w-1.5 md:h-1.5 lg:w-2 lg:h-2 bg-black rounded-full mt-1 md:mt-1.5 lg:mt-2 ml-1 md:ml-1.5 lg:ml-2 relative">
                  <div className="absolute top-0 left-0 w-0.5 h-0.5 md:w-1 md:h-1 bg-white rounded-full" />
                </div>
              </div>
              <div className="w-3 h-3 md:w-4 md:h-4 lg:w-5 lg:h-5 bg-white rounded-full border-2 border-black/20 shadow-inner">
                <div className="w-1 h-1 md:w-1.5 md:h-1.5 lg:w-2 lg:h-2 bg-black rounded-full mt-1 md:mt-1.5 lg:mt-2 ml-1 md:ml-1.5 lg:ml-2 relative">
                  <div className="absolute top-0 left-0 w-0.5 h-0.5 md:w-1 md:h-1 bg-white rounded-full" />
                </div>
              </div>
            </>
          )}
        </motion.div>

        {/* Enhanced Cat Nose */}
        <motion.div 
          className="absolute top-9 md:top-11 lg:top-12 left-1/2 transform -translate-x-1/2"
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div 
            className="w-1.5 h-1.5 md:w-2 md:h-2 lg:w-2.5 lg:h-2.5 rounded-full shadow-sm"
            style={{ 
              backgroundColor: style.accentColor,
              boxShadow: `inset 0 1px 2px rgba(255, 255, 255, 0.3)`
            }}
          />
        </motion.div>

        {/* Enhanced Cat Mouth */}
        <div className="absolute top-11 md:top-13 lg:top-15 left-1/2 transform -translate-x-1/2">
          {(style.eyeStyle === 'happy' || style.eyeStyle === 'excited') && (
            <div className="w-6 h-2 md:w-7 md:h-2.5 lg:w-8 lg:h-3 border-b-3 border-black/60 rounded-full" />
          )}
          {style.eyeStyle === 'sad' && (
            <div className="w-4 h-2 md:w-5 md:h-2.5 lg:w-6 lg:h-3 border-t-3 border-black/60 rounded-full" />
          )}
          {(style.eyeStyle === 'content' || style.eyeStyle === 'normal') && (
            <div className="w-2 h-1 md:w-2.5 md:h-1 lg:w-3 lg:h-1.5 bg-black/40 rounded-full" />
          )}
          {style.eyeStyle === 'sleepy' && (
            <div className="w-3 h-1 md:w-4 md:h-1 lg:w-5 lg:h-1.5 bg-black/30 rounded-full" />
          )}
        </div>

        {/* Enhanced Cat Whiskers */}
        <div className="absolute top-7 md:top-9 lg:top-10 left-0 w-full h-full">
          <div className="absolute top-3 left-0 w-3 h-0.5 md:w-4 md:h-1 lg:w-5 lg:h-1 bg-white/80 rounded-full transform -rotate-12 shadow-sm" />
          <div className="absolute top-4 left-0 w-3 h-0.5 md:w-4 md:h-1 lg:w-5 lg:h-1 bg-white/80 rounded-full shadow-sm" />
          <div className="absolute top-3 right-0 w-3 h-0.5 md:w-4 md:h-1 lg:w-5 lg:h-1 bg-white/80 rounded-full transform rotate-12 shadow-sm" />
          <div className="absolute top-4 right-0 w-3 h-0.5 md:w-4 md:h-1 lg:w-5 lg:h-1 bg-white/80 rounded-full shadow-sm" />
        </div>

        {/* Enhanced Cheek Blush */}
        {(style.eyeStyle === 'happy' || style.eyeStyle === 'excited' || style.eyeStyle === 'content') && (
          <>
            <div 
              className="absolute top-8 left-2 w-2 h-1.5 md:w-3 md:h-2 lg:w-4 lg:h-2.5 rounded-full opacity-30"
              style={{ backgroundColor: style.accentColor }}
            />
            <div 
              className="absolute top-8 right-2 w-2 h-1.5 md:w-3 md:h-2 lg:w-4 lg:h-2.5 rounded-full opacity-30"
              style={{ backgroundColor: style.accentColor }}
            />
          </>
        )}
      </div>

      {/* Enhanced Extra Elements */}
      {style.extraElements === 'sparkles' && (
        <>
          <motion.div 
            className="absolute -top-4 -right-4 w-2 h-2 md:w-3 md:h-3 lg:w-4 lg:h-4 bg-yellow-400 rounded-full"
            animate={{ 
              scale: [1, 1.5, 1],
              opacity: [0.6, 1, 0.6],
              rotate: [0, 180, 360]
            }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.div 
            className="absolute -bottom-2 -left-4 w-1.5 h-1.5 md:w-2 md:h-2 lg:w-3 lg:h-3 bg-yellow-300 rounded-full"
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
          />
          <motion.div 
            className="absolute top-2 right-1 w-1 h-1 md:w-1.5 md:h-1.5 lg:w-2 lg:h-2 bg-yellow-500 rounded-full"
            animate={{ 
              scale: [1, 1.4, 1],
              opacity: [0.4, 1, 0.4]
            }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.7 }}
          />
        </>
      )}
      
      {style.extraElements === 'hearts' && (
        <>
          <motion.div 
            className="absolute -top-2 -right-2 text-pink-500 text-lg md:text-xl lg:text-2xl"
            animate={{ 
              y: [0, -8, 0],
              opacity: [0.6, 1, 0.6],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            💖
          </motion.div>
          <motion.div 
            className="absolute -bottom-1 -left-2 text-pink-400 text-sm md:text-base lg:text-lg"
            animate={{ 
              y: [0, -6, 0],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ duration: 1.8, repeat: Infinity, delay: 0.5 }}
          >
            💕
          </motion.div>
        </>
      )}
      
      {style.extraElements === 'energy' && (
        <>
          <motion.div 
            className="absolute -top-2 -right-2 text-orange-400 text-lg md:text-xl lg:text-2xl"
            animate={{ 
              rotate: [0, 15, -15, 0],
              scale: [1, 1.2, 1]
            }}
            transition={{ duration: 0.6, repeat: Infinity }}
          >
            ⚡
          </motion.div>
          <motion.div 
            className="absolute -bottom-2 -left-2 text-orange-300 text-base md:text-lg lg:text-xl"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, -10, 10, 0]
            }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
          >
            💪
          </motion.div>
        </>
      )}
      
      {style.extraElements === 'tear' && (
        <motion.div 
          className="absolute top-12 left-8 w-1.5 h-3 md:w-2 md:h-4 lg:w-2.5 lg:h-5 bg-blue-300 rounded-full opacity-70"
          animate={{ 
            scaleY: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}
      
      {style.extraElements === 'zzz' && (
        <motion.div 
          className="absolute -top-6 -right-6 text-purple-400 text-sm md:text-base lg:text-lg"
          animate={{ 
            y: [0, -4, 0],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          💤
        </motion.div>
      )}

      {/* Click-Only Interactive Tooltip with Auto-Hide */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          ref={tooltipRef}
          className={getTooltipClasses()}
          initial={false}
          animate={showTooltip ? { 
            opacity: 1, 
            y: 0,
            scale: 1,
            display: 'block'
          } : {
            opacity: 0,
            y: tooltipPosition.position === 'top' ? 10 : -10,
            scale: 0.95,
            transitionEnd: { display: 'none' }
          }}
          transition={{ 
            duration: 0.2, 
            ease: "easeOut"
          }}
          style={{ display: showTooltip ? 'block' : 'none' }}
        >
          <div className="text-center font-medium">
            {getTooltipContent()}
          </div>
          
          {/* Auto-hide progress indicator */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20 rounded-b-lg overflow-hidden">
            <div 
              className="h-full bg-white/40 rounded-b-lg"
              style={{
                animation: showTooltip ? 'tooltip-progress 5s linear forwards' : 'none'
              }}
            />
          </div>
          
          {/* Compact Tooltip Arrow */}
          <div 
            className={`absolute w-2 h-2 bg-black/95 rotate-45 border border-white/10 ${
              tooltipPosition.position === 'top' 
                ? 'bottom-[-4px]' 
                : 'top-[-4px]'
            } ${
              tooltipPosition.align === 'left' 
                ? 'left-4' 
                : tooltipPosition.align === 'right' 
                  ? 'right-4' 
                  : 'left-1/2 transform -translate-x-1/2'
            }`}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}