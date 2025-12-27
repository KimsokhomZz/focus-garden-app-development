import React from 'react';
import { Home, Target, Flower, Clock, User, Menu, BarChart3, Info, Timer, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { useApp } from '../contexts/AppContext';
import { NotificationBell } from './NotificationBell';

export type Tab = 'home' | 'focus' | 'garden' | 'analytics' | 'wellness' | 'history' | 'profile';

interface NavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  isMobile: boolean;
}

export function Navigation({ activeTab, onTabChange, isMobile }: NavigationProps) {
  const { state, timerState } = useApp();

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent, items: typeof mobileNavItems) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const currentIndex = items.findIndex(item => item.id === activeTab);
      let nextIndex;
      
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % items.length;
      } else {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      }
      
      onTabChange(items[nextIndex].id);
    } else if (event.key === 'Home') {
      event.preventDefault();
      onTabChange(items[0].id);
    } else if (event.key === 'End') {
      event.preventDefault();
      onTabChange(items[items.length - 1].id);
    }
  };

  // Mobile navigation items (5 tabs)
  const mobileNavItems = [
    {
      id: 'home' as Tab,
      label: 'Home',
      icon: Home,
      badge: state.tasks.filter(t => !t.done).length > 0 ? state.tasks.filter(t => !t.done).length : undefined,
    },
    {
      id: 'focus' as Tab,
      label: 'Focus',
      icon: Target,
      badge: timerState.status === 'running' ? '●' : undefined,
    },
    {
      id: 'wellness' as Tab,
      label: 'Wellness', 
      icon: Heart,
      badge: state.mood ? '✓' : undefined,
    },
    {
      id: 'garden' as Tab,
      label: 'Garden',
      icon: Flower,
      badge: state.plants.length > 0 ? state.plants.length : undefined,
    },
    {
      id: 'profile' as Tab,
      label: 'Profile',
      icon: User,
      badge: state.user?.isGuest ? '!' : undefined,
    },
  ];

  // Desktop navigation items (with all tabs)
  const desktopNavItems = [
    {
      id: 'home' as Tab,
      label: 'Home',
      icon: Home,
      badge: state.tasks.filter(t => !t.done).length > 0 ? state.tasks.filter(t => !t.done).length : undefined,
    },
    {
      id: 'focus' as Tab,
      label: 'Focus',
      icon: Target,
      badge: timerState.status === 'running' ? '●' : undefined,
    },
    {
      id: 'garden' as Tab,
      label: 'Garden',
      icon: Flower,
      badge: state.plants.length > 0 ? state.plants.length : undefined,
    },
    {
      id: 'analytics' as Tab,
      label: 'Analytics',
      icon: BarChart3,
      badge: state.achievements.length > 0 ? state.achievements.length : undefined,
    },
    {
      id: 'wellness' as Tab,
      label: 'Wellness',
      icon: Heart,
      badge: state.mood ? '✓' : undefined,
    },
    {
      id: 'history' as Tab,
      label: 'History',
      icon: Clock,
    },
    {
      id: 'profile' as Tab,
      label: 'Profile',
      icon: User,
      badge: state.user?.isGuest ? '!' : undefined,
    },
  ];

  if (isMobile) {
    return (
      <nav 
        className="fixed bottom-0 left-0 right-0 bg-white dark:bg-card border-t border-border safe-area-pb z-40 transition-colors duration-300"
        role="tablist"
        aria-label="Main navigation"
        onKeyDown={(e) => handleKeyDown(e, mobileNavItems)}
      >
        <div className="flex items-center justify-around px-4 py-3">
          {mobileNavItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center gap-1.5 h-auto py-3 px-2 relative min-h-[60px] min-w-[60px] touch-feedback transition-all duration-200 ${
                  isActive 
                    ? 'text-primary' 
                    : 'text-muted-foreground hover:text-foreground active:scale-95'
                }`}
                onClick={() => onTabChange(item.id)}
                role="tab"
                aria-selected={isActive}
                aria-label={`Navigate to ${item.label}${item.badge ? `, ${item.badge} items` : ''}`}
                tabIndex={isActive ? 0 : -1}
                data-tab-index={index}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'icon-primary' : 'icon-muted'}`} aria-hidden="true" />
                <span className="text-xs">{item.label}</span>
                {/* Hide badges on mobile for cleaner look but announce them */}
                {item.badge && (
                  <span className="sr-only">
                    {typeof item.badge === 'number' ? `${item.badge} items` : 'Active'}
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </nav>
    );
  }

  // Desktop sidebar
  return (
    <TooltipProvider>
      <nav 
        className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-card border-r border-border z-30 transition-colors duration-300"
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div 
                className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center"
                role="img"
                aria-label="Focus Garden logo"
              >
                <Flower className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-semibold">Focus Garden</h1>
                <p className="text-xs text-muted-foreground">Grow with focus</p>
              </div>
            </div>
          </div>

          {/* User Stats */}
          <div className="p-4 border-b border-border">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">Level</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-2.5 h-2.5 text-muted-foreground/60 hover:text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                      <p>Your current level shows your progress in Focus Garden. Gain XP by completing tasks to level up!</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-semibold">{state.user?.level || 1}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">XP</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-2.5 h-2.5 text-muted-foreground/60 hover:text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                      <p>Experience Points earned from completing tasks, focus sessions, and achieving goals.</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-semibold">{state.user?.xp || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">Streak</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="w-2.5 h-2.5 text-muted-foreground/60 hover:text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                      <p>Your consecutive days of completing all tasks. Keep the streak alive to maintain momentum!</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
                <span className="text-sm font-semibold">🔥 {state.user?.streak || 0}</span>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 p-3 min-h-0">
            <div 
              className="space-y-1" 
              role="tablist" 
              aria-label="Navigation tabs"
              onKeyDown={(e) => handleKeyDown(e, desktopNavItems)}
            >
              {desktopNavItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <Button
                    key={item.id}
                    variant={isActive ? "default" : "ghost"}
                    className={`w-full justify-start gap-3 h-10 min-h-[44px] transition-all duration-200 ${
                      isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent/50 active:scale-95'
                    }`}
                    onClick={() => onTabChange(item.id)}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Navigate to ${item.label}${item.badge ? `, ${item.badge} items` : ''}`}
                    tabIndex={isActive ? 0 : -1}
                    data-tab-index={index}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'icon-primary' : 'icon-muted'}`} aria-hidden="true" />
                    <span className="text-sm">{item.label}</span>
                    {item.badge && (
                      <Badge 
                        variant={item.badge === '●' ? 'destructive' : 'secondary'} 
                        className="ml-auto"
                        aria-label={`${typeof item.badge === 'number' ? item.badge + ' items' : 'Active'}`}
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* Bottom section */}
          <div className="p-3 border-t border-border">
            {state.user?.isGuest && (
              <div className="p-2 bg-primary/10 rounded-lg text-center">
                <p className="text-xs text-primary font-medium mb-1">Guest Mode</p>
                <p className="text-xs text-muted-foreground">
                  Sign up to keep your garden safe!
                </p>
              </div>
            )}
          </div>
        </div>
      </nav>
    </TooltipProvider>
  );
}

// Hook to detect mobile screen size
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}