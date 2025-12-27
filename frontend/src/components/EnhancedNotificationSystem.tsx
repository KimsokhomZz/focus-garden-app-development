import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast, Toaster } from 'sonner@2.0.3';
import { 
  CheckCircle, AlertCircle, Info, X, Flame, Target, Trophy, Zap, Star, 
  TrendingUp, Sparkles, Clock, Gift, Leaf, Confetti, Heart, 
  Celebration, Medal, Crown, Rocket, Sun
} from 'lucide-react';

interface NotificationContextType {
  showSuccess: (message: string, options?: { duration?: number }) => void;
  showError: (message: string, options?: { duration?: number }) => void;
  showInfo: (message: string, options?: { duration?: number }) => void;
  showWarning: (message: string, options?: { duration?: number }) => void;
  showTaskComplete: (taskTitle: string, xp: number) => void;
  showXPGain: (amount: number, reason?: string) => void;
  showLevelUp: (newLevel: number, totalXP: number) => void;
  showStreak: (streakCount: number, isNewRecord?: boolean) => void;
  showAchievement: (title: string, description: string, xp: number, emoji?: string) => void;
  showPlantGrown: (plantName: string, rarity: string) => void;
  showTimerComplete: (taskTitle: string, duration: number) => void;
  showDayComplete: (tasksCompleted: number, xpEarned: number) => void;
  triggerCelebration: (type: 'task' | 'level' | 'achievement' | 'day') => void;
}

// Enhanced audio feedback system
const playNotificationSound = (type: 'success' | 'achievement' | 'levelup' | 'error' | 'celebration' = 'success') => {
  if (typeof window !== 'undefined' && 'AudioContext' in window) {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      const frequencies = {
        success: [523, 659, 784], // C-E-G major chord
        achievement: [523, 659, 784, 1047], // C-E-G-C octave
        levelup: [523, 659, 784, 988, 1175], // Ascending scale
        celebration: [523, 659, 784, 1047, 1319, 1568], // Extended celebration
        error: [220, 196] // Lower, more somber tones
      };
      
      const freq = frequencies[type];
      let time = audioContext.currentTime;
      
      freq.forEach((f, i) => {
        oscillator.frequency.setValueAtTime(f, time);
        time += 0.1;
      });
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + freq.length * 0.1 + 0.2);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + freq.length * 0.1 + 0.2);
    } catch (error) {
      // Silently fail if audio isn't supported
    }
  }
};

const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [50, 100, 50]
    };
    navigator.vibrate(patterns[type]);
  }
};

// Enhanced confetti system
interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  life: number;
  maxLife: number;
  shape: 'circle' | 'square' | 'triangle' | 'star';
}

function EnhancedConfetti({ show, type, onComplete }: { 
  show: boolean; 
  type: 'task' | 'level' | 'achievement' | 'day';
  onComplete?: () => void;
}) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const animationRef = useRef<number>();
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    if (!show) {
      if (pieces.length > 0) {
        setPieces([]);
      }
      return;
    }

    // Only create new confetti if we don't already have pieces
    if (pieces.length === 0 && !isAnimatingRef.current) {
      const colors = {
        task: ['#2BD89A', '#8FD694', '#34D399', '#10B981'],
        level: ['#8C7BFF', '#A18AFF', '#B794F6', '#9F7AEA'],
        achievement: ['#F59E0B', '#FBBF24', '#FCD34D', '#F59E0B'],
        day: ['#2BD89A', '#8C7BFF', '#8FD694', '#F59E0B', '#EC4899']
      };

      const shapes: Array<'circle' | 'square' | 'triangle' | 'star'> = ['circle', 'square', 'triangle', 'star'];
      const pieceCount = type === 'day' ? 80 : type === 'level' ? 60 : 40;

      const newPieces: ConfettiPiece[] = Array.from({ length: pieceCount }, (_, i) => ({
        id: i,
        x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 400),
        y: -20,
        vx: (Math.random() - 0.5) * 8,
        vy: Math.random() * -15 - 5,
        color: colors[type][Math.floor(Math.random() * colors[type].length)],
        size: Math.random() * 12 + 6,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        gravity: Math.random() * 0.3 + 0.2,
        life: 0,
        maxLife: Math.random() * 180 + 120, // 2-5 seconds at 60fps
        shape: shapes[Math.floor(Math.random() * shapes.length)]
      }));

      setPieces(newPieces);
      isAnimatingRef.current = true;
    }
  }, [show, type, pieces.length]);

  // Separate effect for animation loop
  useEffect(() => {
    if (!show || pieces.length === 0) return;

    const animate = () => {
      setPieces(prevPieces => {
        if (prevPieces.length === 0) return prevPieces;

        const updatedPieces = prevPieces
          .map(piece => ({
            ...piece,
            x: piece.x + piece.vx,
            y: piece.y + piece.vy,
            vy: piece.vy + piece.gravity,
            rotation: piece.rotation + piece.rotationSpeed,
            life: piece.life + 1
          }))
          .filter(piece => {
            const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 600;
            const windowWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
            
            return piece.life < piece.maxLife && 
                   piece.y < windowHeight + 50 &&
                   piece.x > -50 && 
                   piece.x < windowWidth + 50;
          });

        if (updatedPieces.length === 0) {
          isAnimatingRef.current = false;
          // Use setTimeout to avoid state update during render
          setTimeout(() => {
            onComplete?.();
          }, 0);
          return [];
        }

        return updatedPieces;
      });

      if (isAnimatingRef.current) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      isAnimatingRef.current = false;
    };
  }, [show, pieces.length, onComplete]);

  // Clean up on unmount and when show changes to false
  useEffect(() => {
    if (!show && isAnimatingRef.current) {
      isAnimatingRef.current = false;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      // Clear pieces after a delay to avoid render state update
      setTimeout(() => {
        setPieces([]);
      }, 0);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      isAnimatingRef.current = false;
    };
  }, [show]);

  if (!show || pieces.length === 0) return null;

  const getShapePath = (shape: string) => {
    switch (shape) {
      case 'triangle':
        return 'polygon(50% 0%, 0% 100%, 100% 100%)';
      case 'star':
        return 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)';
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {pieces.map((piece) => {
        const opacity = Math.max(0, 1 - (piece.life / piece.maxLife));
        return (
          <div
            key={piece.id}
            className="absolute"
            style={{
              left: `${piece.x}px`,
              top: `${piece.y}px`,
              width: `${piece.size}px`,
              height: `${piece.size}px`,
              backgroundColor: piece.color,
              opacity,
              transform: `rotate(${piece.rotation}deg)`,
              borderRadius: piece.shape === 'circle' ? '50%' : piece.shape === 'square' ? '2px' : '0',
              clipPath: piece.shape === 'triangle' || piece.shape === 'star' ? getShapePath(piece.shape) : 'none',
              boxShadow: `0 2px 8px ${piece.color}40`,
            }}
          />
        );
      })}
    </div>
  );
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function EnhancedNotificationProvider({ children }: { children: React.ReactNode }) {
  const [celebrations, setCelebrations] = useState<{
    show: boolean;
    type: 'task' | 'level' | 'achievement' | 'day';
  }>({
    show: false,
    type: 'task'
  });
  
  const celebrationTimeoutRef = useRef<NodeJS.Timeout>();

  const triggerCelebration = useCallback((type: 'task' | 'level' | 'achievement' | 'day') => {
    // Clear any existing timeout
    if (celebrationTimeoutRef.current) {
      clearTimeout(celebrationTimeoutRef.current);
    }
    
    // Prevent multiple celebrations at once
    if (!celebrations.show) {
      setCelebrations({ show: true, type });
    }
  }, [celebrations.show]);

  const showSuccess = (message: string, options: { duration?: number } = {}) => {
    toast.success(
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
          <CheckCircle className="w-4 h-4 text-accent" />
        </div>
        <span className="text-sm font-medium text-foreground">{message}</span>
      </div>,
      {
        duration: options.duration || 3000,
        className: 'success-toast',
      }
    );
  };

  const showError = (message: string, options: { duration?: number } = {}) => {
    playNotificationSound('error');
    triggerHapticFeedback('medium');
    
    toast.error(
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-destructive/20 rounded-full flex items-center justify-center">
          <AlertCircle className="w-4 h-4 text-destructive" />
        </div>
        <span className="text-sm font-medium text-foreground">{message}</span>
      </div>,
      {
        duration: options.duration || 4000,
        className: 'error-toast',
      }
    );
  };

  const showInfo = (message: string, options: { duration?: number } = {}) => {
    toast.info(
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
          <Info className="w-4 h-4 text-primary" />
        </div>
        <span className="text-sm font-medium text-foreground">{message}</span>
      </div>,
      {
        duration: options.duration || 3000,
        className: 'info-toast',
      }
    );
  };

  const showWarning = (message: string, options: { duration?: number } = {}) => {
    toast.warning(
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
          <AlertCircle className="w-4 h-4 text-orange-600" />
        </div>
        <span className="text-sm font-medium text-foreground">{message}</span>
      </div>,
      {
        duration: options.duration || 4000,
        className: 'warning-toast',
      }
    );
  };

  const showTaskComplete = (taskTitle: string, xp: number) => {
    playNotificationSound('celebration');
    triggerHapticFeedback('medium');
    triggerCelebration('task');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-accent/40 to-accent/20 rounded-full flex items-center justify-center relative overflow-hidden shadow-lg">
          <CheckCircle className="w-6 h-6 text-accent relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-accent/30 to-transparent animate-pulse" />
          <div className="absolute -inset-1 bg-accent/20 rounded-full animate-ping" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-foreground">Task Completed! 🎉</span>
            <div className="flex gap-1">
              <Sparkles className="w-4 h-4 text-accent animate-pulse" />
              <Star className="w-3 h-3 text-secondary animate-bounce" />
            </div>
          </div>
          <div className="text-sm text-muted-foreground font-medium truncate mt-0.5">{taskTitle}</div>
          <div className="flex items-center gap-2 mt-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-secondary/15 to-secondary/10 rounded-lg">
              <Zap className="w-4 h-4 text-secondary" />
              <span className="text-sm text-secondary font-bold">+{xp} XP</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-accent font-medium">
              <Heart className="w-3 h-3 animate-pulse" />
              Great job!
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '5s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 5000,
        className: 'task-complete-toast',
      }
    );
  };

  const showXPGain = (amount: number, reason?: string) => {
    toast.success(
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-secondary/20 rounded-full flex items-center justify-center">
          <Zap className="w-5 h-5 text-secondary" />
        </div>
        <div className="flex-1">
          <div className="font-semibold text-sm text-foreground">+{amount} XP Earned!</div>
          {reason && <div className="text-xs text-muted-foreground">{reason}</div>}
        </div>
      </div>,
      {
        duration: 3000,
      }
    );
  };

  const showLevelUp = (newLevel: number, totalXP: number) => {
    playNotificationSound('levelup');
    triggerHapticFeedback('heavy');
    triggerCelebration('level');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-secondary via-primary to-secondary rounded-full flex items-center justify-center relative overflow-hidden shadow-xl notification-glow">
          <Crown className="w-7 h-7 text-white relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent animate-pulse" />
          <div className="absolute -inset-2 bg-gradient-to-br from-secondary to-primary rounded-full blur opacity-40 animate-ping" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-foreground">Level Up! 🚀</span>
            <div className="flex gap-1">
              <Star className="w-4 h-4 text-secondary animate-bounce" style={{animationDelay: '0s'}} />
              <Star className="w-4 h-4 text-secondary animate-bounce" style={{animationDelay: '0.1s'}} />
              <Star className="w-4 h-4 text-secondary animate-bounce" style={{animationDelay: '0.2s'}} />
            </div>
          </div>
          <div className="text-base text-muted-foreground font-semibold mt-1">
            Welcome to Level {newLevel} 🎊
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            You're becoming unstoppable! Keep growing your garden 🌱
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className="px-3 py-1.5 bg-gradient-to-r from-secondary/15 to-primary/15 rounded-lg">
              <span className="text-sm font-bold bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                {totalXP} Total XP
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-primary font-medium">
              <Rocket className="w-3 h-3 animate-pulse" />
              Level {newLevel}
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '7s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 7000,
        className: 'level-up-toast',
      }
    );
  };

  const showStreak = (streakCount: number, isNewRecord: boolean = false) => {
    if (isNewRecord) {
      playNotificationSound('achievement');
      triggerHapticFeedback('heavy');
    }
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-200 to-red-100 rounded-full flex items-center justify-center relative overflow-hidden border border-orange-300">
          <Flame className="w-5 h-5 text-orange-600 relative z-10" />
          {isNewRecord && (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/30 to-red-400/30 animate-pulse" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">
              {isNewRecord ? 'New Record! 🏆' : 'Streak Active! 🔥'}
            </span>
            {isNewRecord && <Trophy className="w-4 h-4 text-orange-600 animate-bounce" />}
          </div>
          <div className="text-sm font-medium text-muted-foreground mt-0.5">
            {streakCount} day{streakCount !== 1 ? 's' : ''} in a row
          </div>
          {isNewRecord && (
            <div className="text-xs text-orange-600 font-medium mt-1 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              You're absolutely crushing it! 🌟
            </div>
          )}
        </div>
      </div>,
      {
        duration: isNewRecord ? 6000 : 4000,
        className: 'streak-toast',
      }
    );
  };

  const showAchievement = (title: string, description: string, xp: number, emoji: string = '🏆') => {
    playNotificationSound('achievement');
    triggerHapticFeedback('heavy');
    triggerCelebration('achievement');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full flex items-center justify-center text-xl relative overflow-hidden shadow-xl border border-yellow-300 notification-glow">
          <span className="relative z-10 text-xl toast-icon-bounce">{emoji}</span>
          <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent" />
          <div className="absolute -inset-2 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur opacity-40 animate-ping" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-foreground">{title}</span>
            <div className="flex gap-1">
              <Sparkles className="w-4 h-4 text-yellow-600 animate-pulse" />
              <Medal className="w-3 h-3 text-orange-600 animate-bounce" />
            </div>
          </div>
          <div className="text-sm text-muted-foreground mt-1 leading-relaxed">{description}</div>
          <div className="flex items-center gap-2 mt-3">
            <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-100 to-orange-100 border border-yellow-300 rounded-lg">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-yellow-700" />
                <span className="text-sm text-yellow-800 font-bold">+{xp} XP</span>
              </div>
            </div>
            <div className="text-sm text-yellow-600 font-bold">Achievement Unlocked! 🎉</div>
          </div>
          <div className="toast-progress" style={{'--duration': '8s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 8000,
        className: 'achievement-toast',
      }
    );
  };

  const showPlantGrown = (plantName: string, rarity: string) => {
    const rarityConfig = {
      common: { 
        color: 'text-green-600', 
        bgColor: 'from-green-100 to-green-50',
        borderColor: 'border-green-200',
        emoji: '🌱'
      },
      uncommon: { 
        color: 'text-blue-600', 
        bgColor: 'from-blue-100 to-blue-50',
        borderColor: 'border-blue-200',
        emoji: '🌿'
      },
      rare: { 
        color: 'text-purple-600', 
        bgColor: 'from-purple-100 to-purple-50',
        borderColor: 'border-purple-200',
        emoji: '🌸'
      },
      legendary: { 
        color: 'text-yellow-600', 
        bgColor: 'from-yellow-100 to-yellow-50',
        borderColor: 'border-yellow-200',
        emoji: '🌺'
      }
    };

    const config = rarityConfig[rarity as keyof typeof rarityConfig] || rarityConfig.common;
    
    if (rarity === 'rare' || rarity === 'legendary') {
      playNotificationSound('achievement');
      triggerHapticFeedback('medium');
    } else {
      playNotificationSound('success');
      triggerHapticFeedback('light');
    }

    toast.success(
      <div className="flex items-start gap-3">
        <div className={`w-12 h-12 bg-gradient-to-br ${config.bgColor} border ${config.borderColor} rounded-full flex items-center justify-center text-xl relative overflow-hidden shadow-lg`}>
          <span className="relative z-10 text-xl">{config.emoji}</span>
          <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-foreground">New Plant Grown! 🌱</span>
            <Leaf className="w-4 h-4 text-accent animate-bounce" />
          </div>
          <div className="text-sm text-muted-foreground font-semibold mt-0.5">{plantName}</div>
          <div className="mt-2">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r ${config.bgColor} border ${config.borderColor} rounded-lg`}>
              <Sparkles className={`w-4 h-4 ${config.color}`} />
              <span className={`text-sm font-bold capitalize ${config.color}`}>
                {rarity} Plant
              </span>
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '6s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 6000,
        className: 'plant-growth-toast',
      }
    );
  };

  const showTimerComplete = (taskTitle: string, duration: number) => {
    playNotificationSound('success');
    triggerHapticFeedback('light');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full flex items-center justify-center relative overflow-hidden border border-primary/20">
          <Target className="w-5 h-5 text-primary relative z-10" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">Focus Session Complete!</span>
            <Clock className="w-4 h-4 text-primary" />
          </div>
          <div className="text-xs text-muted-foreground truncate mt-0.5">{taskTitle}</div>
          <div className="mt-2">
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-primary/10 border border-primary/20 rounded-lg">
              <Clock className="w-3 h-3 text-primary" />
              <span className="text-xs text-primary font-semibold">
                {duration} minutes focused
              </span>
            </div>
          </div>
        </div>
      </div>,
      {
        duration: 5000,
        className: 'timer-complete-toast',
      }
    );
  };

  const showDayComplete = (tasksCompleted: number, xpEarned: number) => {
    playNotificationSound('celebration');
    triggerHapticFeedback('heavy');
    triggerCelebration('day');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 bg-gradient-to-br from-accent via-primary to-secondary rounded-full flex items-center justify-center relative overflow-hidden shadow-xl border border-accent/30 notification-glow">
          <Sun className="w-7 h-7 text-white relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent animate-pulse" />
          <div className="absolute -inset-2 bg-gradient-to-br from-accent to-primary rounded-full blur opacity-50 animate-ping" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-foreground">Perfect Day! 🎊</span>
            <div className="flex gap-1">
              <span className="animate-bounce text-base">🎉</span>
              <span className="animate-bounce text-base" style={{animationDelay: '0.1s'}}>✨</span>
              <span className="animate-bounce text-base" style={{animationDelay: '0.2s'}}>🌟</span>
            </div>
          </div>
          <div className="text-sm text-muted-foreground font-semibold mt-1">
            You've completed all your tasks today! 🏆
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Your garden is thriving thanks to your dedication! 🌱
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className="px-3 py-1.5 bg-accent/15 border border-accent/20 rounded-lg">
              <span className="text-sm text-accent font-bold">
                {tasksCompleted} task{tasksCompleted !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="px-3 py-1.5 bg-secondary/15 border border-secondary/20 rounded-lg">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-secondary" />
                <span className="text-sm text-secondary font-bold">+{xpEarned} XP</span>
              </div>
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '8s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 8000,
        className: 'day-complete-toast',
      }
    );
  };

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (celebrationTimeoutRef.current) {
        clearTimeout(celebrationTimeoutRef.current);
      }
    };
  }, []);

  const handleConfettiComplete = useCallback(() => {
    setCelebrations({ show: false, type: 'task' });
    if (celebrationTimeoutRef.current) {
      clearTimeout(celebrationTimeoutRef.current);
    }
  }, []);

  return (
    <NotificationContext.Provider value={{ 
      showSuccess, 
      showError, 
      showInfo, 
      showWarning,
      showTaskComplete,
      showXPGain,
      showLevelUp,
      showStreak,
      showAchievement,
      showPlantGrown,
      showTimerComplete,
      showDayComplete,
      triggerCelebration
    }}>
      {children}
      <EnhancedConfetti 
        show={celebrations.show} 
        type={celebrations.type}
        onComplete={handleConfettiComplete}
      />
      <Toaster 
        position="top-right" 
        theme="light"
        richColors
        closeButton
        className="toaster group"
        toastOptions={{
          className: 'toast',
          style: {
            background: 'var(--card)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            fontFamily: 'inherit',
            boxShadow: '0 25px 50px rgba(31, 36, 48, 0.08), 0 12px 24px rgba(31, 36, 48, 0.05)',
            padding: '18px 22px',
            backdropFilter: 'blur(12px)',
            minWidth: '340px',
            maxWidth: '450px',
          },
          duration: 4000,
          unstyled: false,
        }}
      />
    </NotificationContext.Provider>
  );
}

export function useEnhancedNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useEnhancedNotifications must be used within EnhancedNotificationProvider');
  }
  return context;
}

// For backward compatibility, export as original names
export const NotificationProvider = EnhancedNotificationProvider;
export const useNotifications = useEnhancedNotifications;