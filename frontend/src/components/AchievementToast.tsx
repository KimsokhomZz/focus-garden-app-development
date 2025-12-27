import React, { useEffect, useState } from 'react';
import { X, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Achievement } from '../types';
import { SprigCheer } from './Sprig';

interface AchievementToastProps {
  achievement: Achievement;
  onDismiss: () => void;
}

export function AchievementToast({ achievement, onDismiss }: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const showTimer = setTimeout(() => setIsVisible(true), 100);
    
    // Auto dismiss after 5 seconds
    const dismissTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onDismiss, 300);
    }, 5000);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(dismissTimer);
    };
  }, [onDismiss]);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onDismiss, 300);
  };

  return (
    <div className={`fixed top-4 right-4 z-50 transition-all duration-300 ${
      isVisible 
        ? 'transform translate-y-0 opacity-100 scale-100' 
        : 'transform -translate-y-2 opacity-0 scale-95'
    }`}>
      <Card className="w-80 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <SprigCheer size="md" animate={true} />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium text-primary">Achievement Unlocked!</span>
              </div>
              
              <h3 className="font-semibold text-foreground mb-1">
                {achievement.title}
              </h3>
              
              <p className="text-sm text-muted-foreground mb-2">
                {achievement.description}
              </p>
              
              <Badge variant="secondary" className="text-xs">
                +{achievement.xp} XP
              </Badge>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="flex-shrink-0 h-6 w-6 p-0 hover:bg-primary/10"
              onClick={handleDismiss}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Achievement notification manager
export function AchievementNotifications() {
  const [visibleAchievements, setVisibleAchievements] = useState<Achievement[]>([]);

  // This would be called from the app context when new achievements are unlocked
  const showAchievement = (achievement: Achievement) => {
    setVisibleAchievements(prev => [...prev, achievement]);
  };

  const dismissAchievement = (achievementId: string) => {
    setVisibleAchievements(prev => prev.filter(a => a.id !== achievementId));
  };

  return (
    <>
      {visibleAchievements.map((achievement, index) => (
        <div
          key={achievement.id}
          style={{ top: `${1 + index * 6}rem` }}
          className="fixed right-4 z-50"
        >
          <AchievementToast
            achievement={achievement}
            onDismiss={() => dismissAchievement(achievement.id)}
          />
        </div>
      ))}
    </>
  );
}