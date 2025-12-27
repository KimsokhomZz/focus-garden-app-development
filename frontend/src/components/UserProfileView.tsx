import React, { useState, useCallback } from 'react';
import { User, Settings, Clock, Award, TrendingUp, Calendar, Mail, Shield, Bell, Palette, Download, FileText, BarChart3 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { useApp } from '../contexts/AppContext';
import { SettingsView } from './SettingsView';
import { HistoryView } from './HistoryView';

interface UserProfileViewProps {
  onNavigateToHistory: () => void;
}

export function UserProfileView({ onNavigateToHistory }: UserProfileViewProps) {
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('profile');

  // Handle tab change with immediate activation
  const handleTabChange = React.useCallback((value: string) => {
    // Force immediate state update
    setActiveTab(value);
  }, []);

  const user = state.user;
  const currentLevel = user?.level || 1;
  const currentXp = user?.xp || 0;
  const nextLevelXp = currentLevel * 100;
  const xpProgress = ((currentXp % 100) / 100) * 100;

  // Calculate user stats
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter(t => t.done).length;
  const totalFocusTime = state.sessions
    .filter(s => s.end)
    .reduce((total, session) => total + (session.duration || 0), 0);
  const totalAchievements = state.achievements.length;
  const gardenSize = state.plants.length;

  const userInitials = user?.name?.split(' ').map(n => n[0]).join('') || user?.email?.slice(0, 2).toUpperCase() || 'GU';

  const handleExportData = () => {
    const exportData = {
      user: state.user,
      tasks: state.tasks,
      sessions: state.sessions,
      notes: state.notes,
      mood: state.mood,
      plants: state.plants,
      achievements: state.achievements,
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-garden-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-full overflow-hidden">
      {/* User Header */}
      <Card className="premium-card border-2 border-primary/20">
        <CardContent className="p-4 sm:p-6">
          {/* Mobile-first responsive layout */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
            {/* Avatar and basic info */}
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <Avatar className="w-12 h-12 sm:w-16 sm:h-16 bg-primary text-primary-foreground flex-shrink-0">
                <AvatarFallback className="bg-primary text-primary-foreground text-base sm:text-xl font-semibold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-semibold truncate max-w-[200px] sm:max-w-none">
                    {user?.name || 'Focus Gardener'}
                  </h1>
                  {user?.isGuest && (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 flex-shrink-0">
                      Guest
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-sm sm:text-base mb-2 truncate">
                  {user?.email || 'guest@focusgarden.app'}
                </p>
              </div>
            </div>
            
            {/* XP Display - Mobile optimized */}
            <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-0 w-full sm:w-auto justify-between sm:justify-start text-center sm:text-right flex-shrink-0">
              <div className="flex sm:flex-col items-center sm:items-end gap-2 sm:gap-1">
                <div className="text-xl sm:text-2xl font-bold text-primary">{currentXp}</div>
                <div className="text-xs text-muted-foreground">XP</div>
              </div>
              <div className="flex flex-col items-center sm:items-end gap-1">
                <Progress value={xpProgress} className="w-16 sm:w-20 h-1.5 sm:h-2" />
                <div className="text-xs text-muted-foreground whitespace-nowrap">
                  {100 - (currentXp % 100)} to level {currentLevel + 1}
                </div>
              </div>
            </div>
          </div>
          
          {/* Stats row - Mobile optimized */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm mt-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-1 flex-shrink-0">
              <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-secondary" />
              <span className="whitespace-nowrap">Level {currentLevel}</span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <span>🔥</span>
              <span className="whitespace-nowrap">{user?.streak || 0} day streak</span>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <Award className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-600" />
              <span className="whitespace-nowrap">{totalAchievements} achievements</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview - Responsive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="premium-card border-2 border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <div className="text-lg sm:text-2xl font-bold text-primary mb-1">{completedTasks}</div>
            <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Tasks Completed</div>
          </CardContent>
        </Card>
        <Card className="premium-card border-2 border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <div className="text-lg sm:text-2xl font-bold text-blue-600 mb-1">{totalFocusTime}</div>
            <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Minutes Focused</div>
          </CardContent>
        </Card>
        <Card className="premium-card border-2 border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <div className="text-lg sm:text-2xl font-bold text-accent mb-1">{gardenSize}</div>
            <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Plants Grown</div>
          </CardContent>
        </Card>
        <Card className="premium-card border-2 border-border">
          <CardContent className="p-3 sm:p-4 text-center">
            <div className="text-lg sm:text-2xl font-bold text-yellow-600 mb-1">{totalAchievements}</div>
            <div className="text-xs sm:text-sm text-muted-foreground leading-tight">Achievements</div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Responsive Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <div className="w-full overflow-hidden px-0.5 sm:px-1">
          <TabsList className="profile-tab-container grid w-full grid-cols-3 bg-white/95 dark:bg-card/95 backdrop-blur-md border border-primary/15 dark:border-primary/20 shadow-lg shadow-primary/5 dark:shadow-primary/10 rounded-2xl p-1 sm:p-1.5 h-auto min-h-[44px] sm:min-h-[48px] relative overflow-hidden">
            {/* Subtle background gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.02] via-transparent to-secondary/[0.02] pointer-events-none" />
            
            <TabsTrigger 
              value="profile"
              data-active={activeTab === 'profile' ? 'true' : 'false'}
              className="profile-tab-trigger flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 sm:py-3 px-1.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback relative overflow-hidden"
            >
              <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden sm:inline truncate">Profile</span>
              <span className="sm:hidden text-[9px] sm:text-[10px] font-semibold truncate leading-tight">Profile</span>
            </TabsTrigger>
            
            <TabsTrigger 
              value="settings"
              data-active={activeTab === 'settings' ? 'true' : 'false'}
              className="profile-tab-trigger flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 sm:py-3 px-1.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback relative overflow-hidden"
            >
              <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden sm:inline truncate">Settings</span>
              <span className="sm:hidden text-[9px] sm:text-[10px] font-semibold truncate leading-tight">Settings</span>
            </TabsTrigger>

            <TabsTrigger 
              value="history"
              data-active={activeTab === 'history' ? 'true' : 'false'}
              className="profile-tab-trigger flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 sm:py-3 px-1.5 sm:px-3 text-xs sm:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback relative overflow-hidden"
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span className="hidden sm:inline truncate">History</span>
              <span className="sm:hidden text-[9px] sm:text-[10px] font-semibold truncate leading-tight">History</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="profile" className="profile-tab-content space-y-4 md:space-y-6 mt-4">
          {/* Account Information */}
          <Card className="premium-card border-2 border-border">
            <CardHeader className="pb-3 sm:pb-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Display Name</Label>
                  <Input 
                    id="name"
                    value={user?.name || ''} 
                    placeholder="Enter your name"
                    className="text-sm sm:text-base"
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                  <Input 
                    id="email"
                    type="email"
                    value={user?.email || ''} 
                    placeholder="Enter your email"
                    className="text-sm sm:text-base"
                    readOnly
                  />
                </div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="space-y-3">
                <h4 className="font-medium text-sm sm:text-base">Account Status</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-green-600 flex-shrink-0" />
                      <span className="text-xs sm:text-sm">Account Type</span>
                    </div>
                    <Badge 
                      variant={user?.isGuest ? "secondary" : "default"}
                      className="text-xs px-2 py-0.5 flex-shrink-0"
                    >
                      {user?.isGuest ? "Guest" : "Registered"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 flex-shrink-0" />
                      <span className="text-xs sm:text-sm">Member Since</span>
                    </div>
                    <span className="text-xs sm:text-sm text-muted-foreground flex-shrink-0">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Today'}
                    </span>
                  </div>
                </div>
              </div>

              {user?.isGuest && (
                <div className="p-3 sm:p-4 bg-primary/10 dark:bg-primary/5 rounded-lg border border-primary/20 dark:border-primary/30 mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="font-medium text-primary text-sm sm:text-base">Upgrade Your Account</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-3 leading-relaxed">
                    Create an account to save your garden progress and access advanced features.
                  </p>
                  <Button 
                    size="sm" 
                    className="bg-primary hover:bg-primary/90 text-xs sm:text-sm w-full sm:w-auto"
                  >
                    Sign Up Now
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Data & Privacy */}
          <Card className="premium-card border-2 border-border">
            <CardHeader className="pb-3 sm:pb-4">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                Data & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">Export Your Data</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      Download all your Focus Garden data as a JSON file
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={handleExportData}
                    className="flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center sm:justify-start flex-shrink-0"
                  >
                    <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                    Export Data
                  </Button>
                </div>
                
                <Separator />
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm sm:text-base">View Analytics</h4>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      See detailed insights about your productivity
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setActiveTab('history')}
                    className="flex items-center gap-2 text-xs sm:text-sm w-full sm:w-auto justify-center sm:justify-start flex-shrink-0"
                  >
                    <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
                    Analytics
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="profile-tab-content mt-4">
          <div className="max-w-full overflow-hidden">
            <SettingsView onNavigateToHistory={onNavigateToHistory} />
          </div>
        </TabsContent>

        <TabsContent value="history" className="profile-tab-content mt-4">
          <div className="max-w-full overflow-hidden">
            <HistoryView />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}