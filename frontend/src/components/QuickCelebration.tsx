import React, { useEffect, useState, useRef } from 'react';
import { CheckCircle, Star, Trophy, Zap, Sparkles, Heart, Crown, Target, Flame, Award } from 'lucide-react';

interface QuickCelebrationProps {
  show: boolean;
  type: 'task' | 'level' | 'achievement' | 'xp';
  message: string;
  onComplete?: () => void;
}

export function QuickCelebration({ show, type, message, onComplete }: QuickCelebrationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'entrance' | 'celebration' | 'exit'>('entrance');
  const timerRef = useRef<NodeJS.Timeout>();
  const phaseTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (show && !isVisible) {
      setIsVisible(true);
      setAnimationPhase('entrance');
      
      // Clear any existing timers
      if (timerRef.current) clearTimeout(timerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      
      // Entrance phase (0.3s)
      phaseTimerRef.current = setTimeout(() => {
        setAnimationPhase('celebration');
        
        // Celebration phase (2.5s)
        timerRef.current = setTimeout(() => {
          setAnimationPhase('exit');
          
          // Exit phase (0.5s) - ensure cleanup
          setTimeout(() => {
            setIsVisible(false);
            setAnimationPhase('entrance'); // Reset to initial state
            // Immediate callback to parent
            onComplete?.();
          }, 500);
        }, 2500);
      }, 300);
    } else if (!show) {
      // Force immediate cleanup when show becomes false
      if (timerRef.current) clearTimeout(timerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      
      setIsVisible(false);
      setAnimationPhase('entrance');
      
      // Ensure parent callback is called immediately
      setTimeout(() => onComplete?.(), 0);
    }
    
    return () => {
      // Cleanup all timers on unmount
      if (timerRef.current) clearTimeout(timerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, [show, isVisible, onComplete]);

  const getIcon = () => {
    switch (type) {
      case 'task':
        return <CheckCircle className="w-10 h-10 text-accent" />;
      case 'level':
        return <Crown className="w-10 h-10 text-primary" />;
      case 'achievement':
        return <Trophy className="w-10 h-10 text-yellow-500" />;
      case 'xp':
        return <Zap className="w-10 h-10 text-secondary" />;
      default:
        return <Sparkles className="w-10 h-10 text-primary" />;
    }
  };

  const getEmojis = () => {
    switch (type) {
      case 'task':
        return ['✨', '🎉', '💫', '⭐', '🌟', '💝'];
      case 'level':
        return ['🚀', '⭐', '🌟', '👑', '🎯', '🔥'];
      case 'achievement':
        return ['🏆', '🎊', '🏅', '🥇', '👏', '🎉'];
      case 'xp':
        return ['⚡', '💎', '✨', '🔋', '💫', '🌈'];
      default:
        return ['✨', '🎉', '💫', '⭐', '🌟', '💝'];
    }
  };

  const getParticleCount = () => {
    switch (type) {
      case 'task': return 16;
      case 'level': return 24;
      case 'achievement': return 32;
      case 'xp': return 20;
      default: return 16;
    }
  };

  const getCelebrationMessages = () => {
    switch (type) {
      case 'task':
        return [
          'Amazing Focus!', 'Task Conquered!', 'Victory Achieved!', 
          'Well Done!', 'Productivity Master!', 'Goal Crushed!'
        ];
      case 'level':
        return [
          'Level Up!', 'New Heights!', 'Ascending!', 
          'Power Boost!', 'Evolution Complete!', 'Rising Higher!'
        ];
      case 'achievement':
        return [
          'Achievement Unlocked!', 'Milestone Reached!', 'Legend Status!',
          'Excellence Achieved!', 'Trophy Earned!', 'Champion!'
        ];
      case 'xp':
        return [
          'XP Gained!', 'Experience Boost!', 'Knowledge +1!',
          'Growing Stronger!', 'Level Progress!', 'Wisdom Earned!'
        ];
      default:
        return ['Awesome!', 'Fantastic!', 'Incredible!'];
    }
  };

  const getRandomMessage = () => {
    const messages = getCelebrationMessages();
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const getBgColors = () => {
    switch (type) {
      case 'task':
        return {
          primary: 'rgba(143, 214, 148, 0.15)',
          secondary: 'rgba(45, 216, 154, 0.1)',
          accent: '#8FD694'
        };
      case 'level':
        return {
          primary: 'rgba(45, 216, 154, 0.2)',
          secondary: 'rgba(140, 123, 255, 0.15)',
          accent: '#2BD89A'
        };
      case 'achievement':
        return {
          primary: 'rgba(245, 158, 11, 0.2)',
          secondary: 'rgba(251, 191, 36, 0.15)',
          accent: '#F59E0B'
        };
      case 'xp':
        return {
          primary: 'rgba(140, 123, 255, 0.2)',
          secondary: 'rgba(161, 138, 255, 0.15)',
          accent: '#8C7BFF'
        };
      default:
        return {
          primary: 'rgba(45, 216, 154, 0.15)',
          secondary: 'rgba(140, 123, 255, 0.1)',
          accent: '#2BD89A'
        };
    }
  };

  // Only render if both show and isVisible are true
  if (!show || !isVisible) {
    return null;
  }

  const emojis = getEmojis();
  const bgColors = getBgColors();
  const particleCount = getParticleCount();
  const displayMessage = message || getRandomMessage();

  return (
    <div 
      className={`fixed inset-0 pointer-events-none z-[70] flex items-center justify-center transition-all duration-500 ${
        animationPhase === 'entrance' ? 'opacity-0 scale-90' :
        animationPhase === 'celebration' ? 'opacity-100 scale-100' :
        'opacity-0 scale-110'
      }`}
      data-celebration-cleanup={!show || !isVisible ? "true" : "false"}
    >
      {/* Enhanced background with multiple layers */}
      <div 
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `
            radial-gradient(circle at 30% 30%, ${bgColors.primary} 0%, transparent 60%),
            radial-gradient(circle at 70% 70%, ${bgColors.secondary} 0%, transparent 60%),
            radial-gradient(circle at 50% 50%, ${bgColors.primary} 0%, transparent 80%)
          `
        }}
      />
      
      {/* Particle explosion effect */}
      {Array.from({ length: particleCount }).map((_, index) => {
        const angle = (index / particleCount) * 360;
        const distance = 150 + Math.random() * 100;
        const x = Math.cos(angle * Math.PI / 180) * distance;
        const y = Math.sin(angle * Math.PI / 180) * distance;
        
        return (
          <div
            key={`particle-${index}`}
            className={`absolute w-2 h-2 rounded-full transition-all duration-2000 ${
              animationPhase === 'celebration' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              background: `linear-gradient(45deg, ${bgColors.accent}, ${bgColors.primary})`,
              transform: animationPhase === 'celebration' ? `translate(${x}px, ${y}px) scale(1)` : 'translate(0, 0) scale(0)',
              animationDelay: `${index * 0.05}s`,
              boxShadow: `0 0 10px ${bgColors.accent}40`
            }}
          />
        );
      })}
      
      {/* Floating emojis with improved animations */}
      {emojis.map((emoji, index) => {
        const startAngle = (index / emojis.length) * 360;
        const radius = 120 + Math.random() * 40;
        const x = Math.cos(startAngle * Math.PI / 180) * radius;
        const y = Math.sin(startAngle * Math.PI / 180) * radius;
        
        return (
          <div
            key={`emoji-${index}`}
            className={`absolute text-3xl md:text-4xl transition-all duration-1500 ${
              animationPhase === 'celebration' ? 'animate-bounce opacity-100' : 'opacity-0'
            }`}
            style={{
              transform: animationPhase === 'celebration' ? `translate(${x}px, ${y}px) rotate(${Math.random() * 360}deg)` : 'translate(0, 0)',
              animationDelay: `${index * 0.15}s`,
              animationDuration: '2s',
              filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))'
            }}
          >
            {emoji}
          </div>
        );
      })}
      
      {/* Enhanced central celebration card */}
      <div 
        className={`premium-card p-8 md:p-10 shadow-2xl backdrop-blur-md border-2 transition-all duration-700 ${
          animationPhase === 'celebration' ? 'scale-100 rotate-0' : 
          animationPhase === 'entrance' ? 'scale-50 rotate-12' : 
          'scale-125 rotate-6'
        }`}
        style={{
          borderColor: bgColors.accent + '40',
          background: `linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.85) 100%)`,
          boxShadow: `
            0 25px 50px rgba(0, 0, 0, 0.2),
            0 0 60px ${bgColors.accent}30,
            inset 0 1px 0 rgba(255, 255, 255, 0.6)
          `
        }}
      >
        <div className="flex flex-col items-center gap-6">
          {/* Enhanced icon with multiple effects */}
          <div className="relative">
            <div 
              className={`absolute -inset-4 rounded-full transition-all duration-1000 ${
                animationPhase === 'celebration' ? 'animate-ping opacity-30' : 'opacity-0'
              }`}
              style={{
                background: `linear-gradient(45deg, ${bgColors.accent}, ${bgColors.primary})`
              }}
            />
            <div 
              className={`absolute -inset-2 rounded-full transition-all duration-700 ${
                animationPhase === 'celebration' ? 'animate-pulse opacity-50' : 'opacity-0'
              }`}
              style={{
                background: `radial-gradient(circle, ${bgColors.accent}50, transparent)`
              }}
            />
            <div 
              className={`relative z-10 p-4 rounded-full transition-all duration-500 ${
                animationPhase === 'celebration' ? 'animate-bounce' : ''
              }`}
              style={{
                background: `linear-gradient(135deg, ${bgColors.accent}20, ${bgColors.primary})`
              }}
            >
              {getIcon()}
            </div>
          </div>
          
          {/* Enhanced message section */}
          <div className="text-center space-y-3">
            <h3 
              className={`font-bold text-xl md:text-2xl text-foreground transition-all duration-500 ${
                animationPhase === 'celebration' ? 'animate-pulse' : ''
              }`}
            >
              {displayMessage}
            </h3>
            
            <div className="flex items-center gap-3 justify-center">
              <Heart 
                className={`w-5 h-5 text-pink-500 transition-all duration-700 ${
                  animationPhase === 'celebration' ? 'animate-pulse scale-110' : 'scale-100'
                }`}
              />
              <span className="text-base text-muted-foreground font-medium">
                Keep up the amazing work!
              </span>
              <Sparkles 
                className={`w-5 h-5 text-primary transition-all duration-700 ${
                  animationPhase === 'celebration' ? 'animate-pulse scale-110' : 'scale-100'
                }`}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Enhanced sparkle field with coordinated movement */}
      {Array.from({ length: 20 }).map((_, index) => {
        const delay = Math.random() * 2;
        const duration = 1.5 + Math.random();
        const size = Math.random() * 6 + 4;
        
        return (
          <div
            key={`sparkle-${index}`}
            className={`absolute transition-opacity duration-1000 ${
              animationPhase === 'celebration' ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              left: `${10 + Math.random() * 80}%`,
              top: `${10 + Math.random() * 80}%`,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`
            }}
          >
            <Sparkles 
              className={`animate-ping text-primary/70 transition-all duration-700`}
              style={{ 
                width: `${size}px`, 
                height: `${size}px`,
                filter: `hue-rotate(${index * 30}deg) brightness(1.2)`
              }}
            />
          </div>
        );
      })}
      
      {/* Confetti bursts for major celebrations */}
      {(type === 'level' || type === 'achievement') && Array.from({ length: 12 }).map((_, index) => (
        <div
          key={`confetti-${index}`}
          className={`absolute w-3 h-6 transition-all duration-2000 ${
            animationPhase === 'celebration' ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            left: '50%',
            top: '30%',
            background: `linear-gradient(45deg, ${['#2BD89A', '#8C7BFF', '#F59E0B', '#EF4444', '#8FD694'][index % 5]}, transparent)`,
            transform: animationPhase === 'celebration' ? 
              `translateX(-50%) rotate(${index * 30}deg) translateY(-200px) rotateZ(${index * 45}deg)` : 
              'translateX(-50%) rotate(0deg) translateY(0px)',
            animationDelay: `${index * 0.1}s`
          }}
        />
      ))}
    </div>
  );
}