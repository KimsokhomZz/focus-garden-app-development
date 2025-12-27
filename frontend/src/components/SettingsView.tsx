import React, { useState } from 'react';
import { Settings, User, Bell, Palette, Info, LogOut, UserPlus, Clock, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { useApp } from '../contexts/AppContext';
import { useAccessibility } from './AccessibilityProvider';
import { SprigIdle } from './Sprig';

interface SettingsViewProps {
  onNavigateToHistory?: () => void;
}

export function SettingsView({ onNavigateToHistory }: SettingsViewProps = {}) {
  const { state, dispatch } = useApp();
  const { announceToScreenReader } = useAccessibility();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleSettingChange = (key: string, value: any) => {
    dispatch({ type: 'UPDATE_SETTINGS', key, value });
    
    // Mark that user has explicitly set preferences
    if (['darkMode', 'reducedMotion', 'highContrast', 'largeText'].includes(key)) {
      localStorage.setItem('user-preferences-set', 'true');
    }
    
    // Announce changes to screen readers
    switch (key) {
      case 'darkMode':
        announceToScreenReader(value ? 'Dark mode enabled' : 'Light mode enabled');
        break;
      case 'reducedMotion':
        announceToScreenReader(value ? 'Reduced motion enabled' : 'Animations enabled');
        break;
      case 'highContrast':
        announceToScreenReader(value ? 'High contrast mode enabled' : 'Standard contrast enabled');
        break;
      case 'largeText':
        announceToScreenReader(value ? 'Large text enabled' : 'Normal text size enabled');
        break;
      case 'soundEnabled':
        announceToScreenReader(value ? 'Sound effects enabled' : 'Sound effects disabled');
        break;
      case 'notificationsEnabled':
        announceToScreenReader(value ? 'Notifications enabled' : 'Notifications disabled');
        break;
      case 'pomodoroMinutes':
        announceToScreenReader(`Pomodoro duration set to ${value} minutes`);
        break;
      case 'shortBreakMinutes':
        announceToScreenReader(`Short break duration set to ${value} minutes`);
        break;
      case 'dailyTaskLimit':
        announceToScreenReader(`Daily task limit set to ${value} tasks`);
        break;
    }
  };

  const handleSignUp = () => {
    // Mock sign up process - in real app would integrate with auth
    setShowUpgradeModal(false);
    // For demo purposes, show success message
    alert('Account creation coming soon! Your progress is safely stored locally for now.');
  };

  const user = state.user;
  const settings = state.settings;

  return (
    <div className="space-y-4 sm:space-y-6 pb-20 md:pb-6 max-w-full overflow-hidden">
      {/* Header */}
      <div className="px-1">
        <h1 
          className="text-xl sm:text-2xl font-bold text-foreground"
          id="settings-heading"
        >
          Settings
        </h1>
        <p 
          className="text-sm sm:text-base text-muted-foreground"
          aria-describedby="settings-heading"
        >
          Customize your Focus Garden experience
        </p>
      </div>

      {/* Account Section */}
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle 
            className="flex items-center gap-2 text-base sm:text-lg"
            id="account-section"
          >
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" aria-hidden="true" />
            Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <SprigIdle size="sm" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm sm:text-base truncate">
                  {user?.isGuest ? 'Guest User' : user?.name || 'User'}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Level {user?.level || 1} • {user?.xp || 0} XP
                </p>
                <div className="flex flex-wrap gap-1 sm:gap-2 mt-1">
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    🌱 {state.plants.length} plants
                  </Badge>
                  <Badge variant="outline" className="text-xs px-1.5 py-0.5">
                    🔥 {user?.streak || 0} streak
                  </Badge>
                </div>
              </div>
            </div>
            {user?.isGuest && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowUpgradeModal(true)}
                className="w-full sm:w-auto flex-shrink-0"
              >
                <UserPlus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="text-xs sm:text-sm">Sign Up</span>
              </Button>
            )}
          </div>
          
          {user?.isGuest && (
            <Alert className="mt-3">
              <Info className="w-3 h-3 sm:w-4 sm:h-4" />
              <AlertDescription className="text-xs sm:text-sm leading-relaxed">
                You're using Focus Garden as a guest. Sign up to keep your garden safe and 
                sync across devices!
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Data & History */}
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
            Data & History
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <Button
            variant="ghost"
            className="w-full justify-between h-auto py-3 sm:py-4 px-3 sm:px-4 text-left"
            onClick={onNavigateToHistory}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm sm:text-base">Session History</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  View your past focus sessions and notes
                </p>
              </div>
            </div>
            <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-muted-foreground flex-shrink-0" />
          </Button>
        </CardContent>
      </Card>

      {/* Focus Settings */}
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="text-base sm:text-lg">Focus Timer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center gap-2">
              <label 
                htmlFor="pomodoro-slider"
                className="text-xs sm:text-sm font-medium flex-1"
              >
                Pomodoro Duration
              </label>
              <span 
                className="text-xs sm:text-sm text-muted-foreground flex-shrink-0"
                aria-live="polite"
              >
                {settings.pomodoroMinutes} minutes
              </span>
            </div>
            <Slider
              id="pomodoro-slider"
              value={[settings.pomodoroMinutes]}
              onValueChange={([value]) => handleSettingChange('pomodoroMinutes', value)}
              min={15}
              max={60}
              step={5}
              className="w-full"
              aria-label={`Pomodoro duration: ${settings.pomodoroMinutes} minutes`}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center gap-2">
              <label 
                htmlFor="short-break-slider"
                className="text-xs sm:text-sm font-medium flex-1"
              >
                Short Break
              </label>
              <span 
                className="text-xs sm:text-sm text-muted-foreground flex-shrink-0"
                aria-live="polite"
              >
                {settings.shortBreakMinutes} minutes
              </span>
            </div>
            <Slider
              id="short-break-slider"
              value={[settings.shortBreakMinutes]}
              onValueChange={([value]) => handleSettingChange('shortBreakMinutes', value)}
              min={3}
              max={15}
              step={1}
              className="w-full"
              aria-label={`Short break duration: ${settings.shortBreakMinutes} minutes`}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center gap-2">
              <label 
                htmlFor="task-limit-slider"
                className="text-xs sm:text-sm font-medium flex-1"
              >
                Daily Task Limit
              </label>
              <span 
                className="text-xs sm:text-sm text-muted-foreground flex-shrink-0"
                aria-live="polite"
              >
                {settings.dailyTaskLimit} tasks
              </span>
            </div>
            <Slider
              id="task-limit-slider"
              value={[settings.dailyTaskLimit]}
              onValueChange={([value]) => handleSettingChange('dailyTaskLimit', value)}
              min={3}
              max={10}
              step={1}
              className="w-full"
              aria-label={`Daily task limit: ${settings.dailyTaskLimit} tasks`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="sound-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                Sound Effects
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="sound-description"
              >
                Play sounds for timer and achievements
              </p>
            </div>
            <Switch
              id="sound-toggle"
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => handleSettingChange('soundEnabled', checked)}
              className="flex-shrink-0"
              aria-describedby="sound-description"
              aria-label={`Sound effects ${settings.soundEnabled ? 'enabled' : 'disabled'}`}
            />
          </div>

          <Separator />

          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="notifications-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                Notifications
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="notifications-description"
              >
                Get reminders and encouragement
              </p>
            </div>
            <Switch
              id="notifications-toggle"
              checked={settings.notificationsEnabled}
              onCheckedChange={(checked) => handleSettingChange('notificationsEnabled', checked)}
              className="flex-shrink-0"
              aria-describedby="notifications-description"
              aria-label={`Notifications ${settings.notificationsEnabled ? 'enabled' : 'disabled'}`}
            />
          </div>

          <Separator />

          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="dark-mode-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                Dark Mode
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="dark-mode-description"
              >
                Switch to dark theme
              </p>
            </div>
            <Switch
              id="dark-mode-toggle"
              checked={settings.darkMode}
              onCheckedChange={(checked) => handleSettingChange('darkMode', checked)}
              className="flex-shrink-0"
              aria-describedby="dark-mode-description"
              aria-label={`Dark mode ${settings.darkMode ? 'enabled' : 'disabled'}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Accessibility - Hidden for now */}
      {/* 
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Accessibility className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
            Accessibility
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="reduced-motion-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                Reduced Motion
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="reduced-motion-description"
              >
                Minimize animations and transitions
              </p>
            </div>
            <Switch
              id="reduced-motion-toggle"
              checked={settings.reducedMotion}
              onCheckedChange={(checked) => handleSettingChange('reducedMotion', checked)}
              className="flex-shrink-0"
              aria-describedby="reduced-motion-description"
              aria-label={`Reduced motion ${settings.reducedMotion ? 'enabled' : 'disabled'}`}
            />
          </div>

          <Separator />

          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="high-contrast-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                High Contrast
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="high-contrast-description"
              >
                Increase contrast for better visibility
              </p>
            </div>
            <Switch
              id="high-contrast-toggle"
              checked={settings.highContrast}
              onCheckedChange={(checked) => handleSettingChange('highContrast', checked)}
              className="flex-shrink-0"
              aria-describedby="high-contrast-description"
              aria-label={`High contrast ${settings.highContrast ? 'enabled' : 'disabled'}`}
            />
          </div>

          <Separator />

          <div className="flex items-start sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <label 
                htmlFor="large-text-toggle"
                className="font-medium text-sm sm:text-base cursor-pointer"
              >
                Large Text
              </label>
              <p 
                className="text-xs sm:text-sm text-muted-foreground leading-relaxed"
                id="large-text-description"
              >
                Increase text size throughout the app
              </p>
            </div>
            <Switch
              id="large-text-toggle"
              checked={settings.largeText}
              onCheckedChange={(checked) => handleSettingChange('largeText', checked)}
              className="flex-shrink-0"
              aria-describedby="large-text-description"
              aria-label={`Large text ${settings.largeText ? 'enabled' : 'disabled'}`}
            />
          </div>
        </CardContent>
      </Card>
      */}

      {/* About */}
      <Card className="premium-card">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Info className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
            About Focus Garden
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs sm:text-sm text-muted-foreground px-4 sm:px-6">
          <p className="leading-relaxed">
            Focus Garden helps you cultivate productivity through gamified task management 
            and focus sessions. Complete your daily tasks to grow beautiful plants in your 
            personal garden.
          </p>
          <div className="flex justify-between items-center pt-2 border-t">
            <span>Version</span>
            <span>1.0.0 (Demo)</span>
          </div>
        </CardContent>
      </Card>

      {/* Sign Up Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Keep Your Garden Safe! 🌱</DialogTitle>
            <DialogDescription>
              Create an account to preserve your progress and access advanced features
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-center py-6">
              <SprigIdle size="lg" className="mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                Sign up to preserve your progress and access your garden from any device!
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-accent/20 rounded-lg">
                <span className="text-lg">☁️</span>
                <div>
                  <p className="font-medium text-sm">Cloud Sync</p>
                  <p className="text-xs text-muted-foreground">
                    Access your garden from anywhere
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-accent/20 rounded-lg">
                <span className="text-lg">🏆</span>
                <div>
                  <p className="font-medium text-sm">Achievement History</p>
                  <p className="text-xs text-muted-foreground">
                    Keep track of all your progress
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-accent/20 rounded-lg">
                <span className="text-lg">📊</span>
                <div>
                  <p className="font-medium text-sm">Advanced Analytics</p>
                  <p className="text-xs text-muted-foreground">
                    Detailed insights into your habits
                  </p>
                </div>
              </div>
            </div>

            <Alert>
              <Info className="w-4 h-4" />
              <AlertDescription className="text-xs">
                Focus Garden is not designed for collecting personally identifiable information 
                or securing sensitive data. We prioritize your privacy and focus on productivity.
              </AlertDescription>
            </Alert>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" className="flex-1" onClick={() => setShowUpgradeModal(false)}>
                Maybe Later
              </Button>
              <Button className="flex-1" onClick={handleSignUp}>
                Create Account
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}