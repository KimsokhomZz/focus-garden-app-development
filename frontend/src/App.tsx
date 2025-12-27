import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { NotificationProvider, useNotifications } from './components/EnhancedNotificationSystem';
import { AccessibilityProvider, useAccessibility } from './components/AccessibilityProvider';
import { Navigation, Tab } from './components/Navigation';
import { CelebrationTrigger } from './components/ConfettiOverlay';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { QuickCelebration } from './components/QuickCelebration';
import { getAchievementEmoji } from './utils/achievements';

// Import components
import HomeView from './components/HomeView';
import FocusView from './components/FocusView_enhanced';
import GardenView from './components/GardenView';
import AnalyticsView from './components/AnalyticsView';
import { HistoryView } from './components/HistoryView';
import { UserProfileView } from './components/UserProfileView';
import WellnessView from './components/WellnessView';
import OnboardingView from './components/OnboardingView';
import MoodTracker from './components/MoodTracker';
import ConfidenceTracker from './components/ConfidenceTracker';

// Main app content component
function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [selectedTaskId, setSelectedTaskId] = useState<string>();
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationType, setCelebrationType] = useState<'task' | 'level' | 'achievement' | 'xp'>('task');
  const [celebrationMessage, setCelebrationMessage] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { state, dispatch, timerState } = useApp();
  const { announceToScreenReader } = useAccessibility();
  const { showLevelUp, showAchievement } = useNotifications();

  // Handle responsive layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Handle theme changes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    
    if (state.settings.darkMode) {
      root.classList.add('dark');
      body.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      body.setAttribute('data-theme', 'light');
    }

    root.classList.toggle('reduce-motion', state.settings.reducedMotion);
    root.classList.toggle('high-contrast', state.settings.highContrast);
    root.classList.toggle('large-text', state.settings.largeText);
  }, [state.settings.darkMode, state.settings.reducedMotion, state.settings.highContrast, state.settings.largeText]);

  // Handle onboarding
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!state.onboardingCompleted) {
        setShowOnboarding(true);
      }
    }, 100);
    return () => clearTimeout(timer);
  }, [state.onboardingCompleted]);

  // Handle level up notifications
  useEffect(() => {
    if (state.levelUpTriggered) {
      const { newLevel, totalXP } = state.levelUpTriggered;
      showLevelUp(newLevel, totalXP);
      triggerCelebration('level', `Level ${newLevel} Reached!`);
      dispatch({ type: 'CLEAR_LEVEL_UP_TRIGGER' });
    }
  }, [state.levelUpTriggered, showLevelUp, dispatch]);

  // Handle new achievement notifications
  useEffect(() => {
    if (state.newAchievements?.length) {
      state.newAchievements.forEach(achievement => {
        const emoji = getAchievementEmoji(achievement.type);
        showAchievement(achievement.title, achievement.description, achievement.xp, emoji);
        triggerCelebration('achievement', achievement.title);
      });
      dispatch({ type: 'CLEAR_NEW_ACHIEVEMENTS' });
    }
  }, [state.newAchievements, showAchievement, dispatch]);

  // Handle task completion celebration
  useEffect(() => {
    if (state.lastCompletedTask) {
      triggerCelebration('task', `"${state.lastCompletedTask.title}" completed!`);
      setTimeout(() => dispatch({ type: 'CLEAR_COMPLETED_TASK' }), 100);
    }
  }, [state.lastCompletedTask, dispatch]);

  const triggerCelebration = (type: 'task' | 'level' | 'achievement' | 'xp', message: string) => {
    setShowCelebration(false);
    setTimeout(() => {
      setCelebrationType(type);
      setCelebrationMessage(message);
      setShowCelebration(true);
    }, 50);
  };

  const handleStartFocus = (taskId?: string) => {
    if (taskId) setSelectedTaskId(taskId);
    setActiveTab('focus');
  };

  const handleAddNote = (taskId: string) => {
    setSelectedTaskId(taskId);
    setActiveTab('focus');
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
  };

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    announceToScreenReader('Welcome to Focus Garden! You can now start adding tasks and tracking your progress.');
  };

  const handleCelebrationComplete = () => {
    setShowCelebration(false);
  };

  const getLayoutClasses = () => {
    if (isMobile) return 'px-3 pt-12 pb-24';
    if (window.innerWidth < 1024) return 'ml-16 px-8 pt-12 pb-8';
    return 'ml-64 px-8 pt-12 pb-8';
  };

  const getContentSpacing = () => {
    return isMobile ? 'space-y-8' : 'space-y-6';
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <div>
            <HomeView onStartFocus={handleStartFocus} onAddNote={handleAddNote} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
              <MoodTracker compact={true} />
              <ConfidenceTracker compact={true} />
            </div>
          </div>
        );
      case 'focus':
        return <FocusView selectedTaskId={selectedTaskId} />;
      case 'garden':
        return <GardenView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'wellness':
        return <WellnessView />;
      case 'history':
        return <HistoryView />;
      case 'profile':
        return <UserProfileView onNavigateToHistory={handleTabChange} />;
      default:
        return <HomeView onStartFocus={handleStartFocus} onAddNote={handleAddNote} />;
    }
  };

  // Show onboarding if needed
  if (showOnboarding) {
    return <OnboardingView onComplete={handleOnboardingComplete} />;
  }

  return (
    <CelebrationTrigger trigger={showCelebration}>
      <div 
        className="min-h-screen bg-background transition-colors duration-300"
        role="application"
        aria-label="Focus Garden - Productivity App"
      >
        <QuickCelebration 
          show={showCelebration}
          type={celebrationType}
          message={celebrationMessage}
          onComplete={handleCelebrationComplete}
        />

        <div
          id="announcements"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        />

        <a
          href="#main-content"
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg"
        >
          Skip to main content
        </a>

        <KeyboardShortcuts
          onTabChange={handleTabChange}
          onStartFocus={() => handleStartFocus()}
          onPauseTimer={() => {}}
          onCompleteTimer={() => {}}
          onNewTask={() => setActiveTab('home')}
          timerState={timerState.status}
        />
        
        <Navigation 
          activeTab={activeTab} 
          onTabChange={handleTabChange} 
          isMobile={isMobile}
        />

        <main 
          id="main-content"
          className={`relative min-h-screen transition-all duration-200 ${getLayoutClasses()}`}
          role="main"
          aria-label={`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} content`}
          tabIndex={-1}
        >
          <div className={`relative z-10 ${getContentSpacing()}`}>
            {renderContent()}
          </div>

          <div 
            className={`absolute inset-0 -z-10 pointer-events-none ${
              isMobile 
                ? 'bg-gradient-to-b from-background via-background/95 to-background' 
                : 'bg-gradient-to-br from-background via-background/98 to-background'
            }`}
          />
        </main>
      </div>
    </CelebrationTrigger>
  );
}

// Main App component
export default function App() {
  return (
    <AppProvider>
      <NotificationProvider>
        <AccessibilityProvider>
          <AppContent />
        </AccessibilityProvider>
      </NotificationProvider>
    </AppProvider>
  );
}