import React, { createContext, useContext, useState } from 'react';
import { toast, Toaster } from 'sonner@2.0.3';
import { CheckCircle, AlertCircle, Info, X, Flame, Target, Trophy, Zap, Star, TrendingUp, Sparkles, Clock, Gift, Leaf } from 'lucide-react';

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
}

// Utility functions for enhanced feedback
const playNotificationSound = (type: 'success' | 'achievement' | 'levelup' | 'error' = 'success') => {
  // Simple audio feedback using Web Audio API
  if (typeof window !== 'undefined' && 'AudioContext' in window) {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Different frequencies for different notification types
      const frequencies = {
        success: [523, 659, 784], // C-E-G major chord
        achievement: [523, 659, 784, 1047], // C-E-G-C octave
        levelup: [523, 659, 784, 988, 1175], // Ascending scale
        error: [220, 196] // Lower, more somber tones
      };
      
      const freq = frequencies[type];
      
      oscillator.frequency.setValueAtTime(freq[0], audioContext.currentTime);
      freq.forEach((f, i) => {
        if (i > 0) {
          oscillator.frequency.setValueAtTime(f, audioContext.currentTime + i * 0.1);
        }
      });
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (error) {
      // Silently fail if audio isn't supported
    }
  }
};

const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' = 'light') => {
  // Haptic feedback for supported devices
  if (typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator) {
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [50, 100, 50]
    };
    navigator.vibrate(patterns[type]);
  }
};

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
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
    playNotificationSound('success');
    triggerHapticFeedback('light');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-accent/30 to-accent/10 rounded-full flex items-center justify-center relative overflow-hidden">
          <CheckCircle className="w-5 h-5 text-accent relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">Task Completed!</span>
            <Sparkles className="w-4 h-4 text-accent animate-pulse" />
          </div>
          <div className="text-xs text-muted-foreground truncate mt-0.5">{taskTitle}</div>
          <div className="flex items-center gap-1.5 mt-2 px-2 py-1 bg-secondary/10 rounded-lg w-fit">
            <Zap className="w-3 h-3 text-secondary" />
            <span className="text-xs text-secondary font-semibold">+{xp} XP</span>
          </div>
          <div className="toast-progress" style={{'--duration': '4.5s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 4500,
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
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-secondary via-primary to-secondary rounded-full flex items-center justify-center relative overflow-hidden shadow-lg notification-glow">
          <Star className="w-6 h-6 text-white relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse" />
          <div className="absolute -inset-1 bg-gradient-to-br from-secondary to-primary rounded-full blur opacity-30" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-foreground">Level Up!</span>
            <div className="flex gap-1">
              <Star className="w-3 h-3 text-secondary animate-bounce" style={{animationDelay: '0s'}} />
              <Star className="w-3 h-3 text-secondary animate-bounce" style={{animationDelay: '0.1s'}} />
              <Star className="w-3 h-3 text-secondary animate-bounce" style={{animationDelay: '0.2s'}} />
            </div>
          </div>
          <div className="text-sm text-muted-foreground font-medium mt-0.5">
            Welcome to Level {newLevel} 🎉
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="px-2 py-1 bg-gradient-to-r from-secondary/10 to-primary/10 rounded-lg">
              <span className="text-xs font-semibold bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent">
                {totalXP} Total XP
              </span>
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '6s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 6000,
        className: 'level-up-toast',
      }
    );
  };

  const showStreak = (streakCount: number, isNewRecord: boolean = false) => {
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-50 rounded-full flex items-center justify-center relative overflow-hidden border border-orange-200">
          <Flame className="w-5 h-5 text-orange-600 relative z-10" />
          {isNewRecord && (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-300/20 to-red-300/20 animate-pulse" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">
              {isNewRecord ? 'New Record!' : 'Streak Active!'}
            </span>
            {isNewRecord && <Trophy className="w-4 h-4 text-orange-600" />}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            🔥 {streakCount} day{streakCount !== 1 ? 's' : ''} in a row
          </div>
          {isNewRecord && (
            <div className="text-xs text-orange-600 font-medium mt-1">
              Keep it up, you're on fire! 🌟
            </div>
          )}
        </div>
      </div>,
      {
        duration: isNewRecord ? 5000 : 4000,
        className: 'streak-toast',
      }
    );
  };

  const showAchievement = (title: string, description: string, xp: number, emoji: string = '🏆') => {
    playNotificationSound('achievement');
    triggerHapticFeedback('medium');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-full flex items-center justify-center text-lg relative overflow-hidden shadow-lg border border-yellow-300 notification-glow">
          <span className="relative z-10 text-lg toast-icon-bounce">{emoji}</span>
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
          <div className="absolute -inset-1 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full blur opacity-30" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-foreground">{title}</span>
            <div className="flex">
              <Sparkles className="w-3 h-3 text-yellow-600 animate-pulse" />
            </div>
          </div>
          <div className="text-xs text-muted-foreground mt-1 leading-relaxed">{description}</div>
          <div className="flex items-center gap-2 mt-2">
            <div className="px-2 py-1 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-1">
                <Trophy className="w-3 h-3 text-yellow-600" />
                <span className="text-xs text-yellow-700 font-semibold">+{xp} XP</span>
              </div>
            </div>
            <div className="text-xs text-yellow-600 font-medium">Achievement Unlocked!</div>
          </div>
          <div className="toast-progress" style={{'--duration': '7s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 7000,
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

    toast.success(
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 bg-gradient-to-br ${config.bgColor} border ${config.borderColor} rounded-full flex items-center justify-center text-lg relative overflow-hidden`}>
          <span className="relative z-10">{config.emoji}</span>
          <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">New Plant Grown!</span>
            <Leaf className="w-4 h-4 text-accent animate-bounce" />
          </div>
          <div className="text-xs text-muted-foreground font-medium mt-0.5">{plantName}</div>
          <div className="mt-2">
            <div className={`inline-flex items-center gap-1.5 px-2 py-1 bg-gradient-to-r ${config.bgColor} border ${config.borderColor} rounded-lg`}>
              <Sparkles className={`w-3 h-3 ${config.color}`} />
              <span className={`text-xs font-semibold capitalize ${config.color}`}>
                {rarity} Plant
              </span>
            </div>
          </div>
        </div>
      </div>,
      {
        duration: 5500,
        className: 'plant-growth-toast',
      }
    );
  };

  const showTimerComplete = (taskTitle: string, duration: number) => {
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
    playNotificationSound('achievement');
    triggerHapticFeedback('heavy');
    
    toast.success(
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-accent via-primary to-secondary rounded-full flex items-center justify-center relative overflow-hidden shadow-lg border border-accent/30 notification-glow">
          <TrendingUp className="w-6 h-6 text-white relative z-10 toast-icon-bounce" />
          <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse" />
          <div className="absolute -inset-1 bg-gradient-to-br from-accent to-primary rounded-full blur opacity-40" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-base text-foreground">Day Complete!</span>
            <div className="flex gap-1">
              <span className="animate-bounce">🎉</span>
              <span className="animate-bounce" style={{animationDelay: '0.1s'}}>✨</span>
              <span className="animate-bounce" style={{animationDelay: '0.2s'}}>🌟</span>
            </div>
          </div>
          <div className="text-xs text-muted-foreground font-medium mt-0.5">
            Amazing work today! You're building great habits 🌱
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="px-2 py-1 bg-accent/10 border border-accent/20 rounded-lg">
              <span className="text-xs text-accent font-semibold">
                {tasksCompleted} task{tasksCompleted !== 1 ? 's' : ''} completed
              </span>
            </div>
            <div className="px-2 py-1 bg-secondary/10 border border-secondary/20 rounded-lg">
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-secondary" />
                <span className="text-xs text-secondary font-semibold">+{xpEarned} XP</span>
              </div>
            </div>
          </div>
          <div className="toast-progress" style={{'--duration': '7s'} as React.CSSProperties} />
        </div>
      </div>,
      {
        duration: 7000,
        className: 'day-complete-toast',
      }
    );
  };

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
      showDayComplete
    }}>
      {children}
      <Toaster 
        position="top-right" 
        theme="light"
        richColors
        closeButton
        className="toaster group"
        toastOptions={{
          className: 'toast',
          style: {
            background: '#ffffff',
            color: '#1F2430',
            border: '1px solid rgba(31, 36, 48, 0.08)',
            borderRadius: '16px',
            fontFamily: 'inherit',
            boxShadow: '0 20px 40px rgba(31, 36, 48, 0.08), 0 8px 16px rgba(31, 36, 48, 0.05)',
            padding: '16px 20px',
            backdropFilter: 'blur(8px)',
            minWidth: '320px',
            maxWidth: '420px',
          },
          duration: 4000,
          unstyled: false,
        }}
      />
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}