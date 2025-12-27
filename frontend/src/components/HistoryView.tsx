import React, { useState, useCallback } from 'react';
import { Calendar, Clock, StickyNote, TrendingUp, Download, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useApp } from '../contexts/AppContext';
import { NoteActions } from './NoteActions';
import { NotesView } from './NotesView';

export function HistoryView() {
  const { state } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [activeTab, setActiveTab] = useState('daily');

  // Handle tab change with immediate activation
  const handleTabChange = React.useCallback((value: string) => {
    // Force immediate state update
    setActiveTab(value);
  }, []);

  // Generate accurate historical data based on actual app state
  const getHistoricalData = () => {
    const today = new Date();
    const days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toISOString().split('T')[0];
      const isToday = i === 0;
      
      if (isToday) {
        // Use real data for today
        days.push({
          date: dateString,
          dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNumber: date.getDate(),
          completed: state.currentDay?.completed || false,
          tasksCompleted: state.tasks.filter(t => t.done).length,
          totalTasks: state.tasks.length,
          focusMinutes: state.sessions.reduce((acc, session) => acc + (session.duration || 0), 0),
          notesCount: state.notes.length,
          mood: state.mood,
        });
      } else {
        // Use mood history for historical data where available
        const historicalMood = state.moodHistory?.find(mood => 
          mood.time && new Date(mood.time).toISOString().split('T')[0] === dateString
        );
        
        // Only show real historical data - no fake data
        days.push({
          date: dateString,
          dayName: date.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNumber: date.getDate(),
          completed: false, // No fake completion
          tasksCompleted: 0, // No fake tasks
          totalTasks: 0,
          focusMinutes: 0, // No fake focus time
          notesCount: 0, // No fake notes
          mood: historicalMood || null, // Only real mood data
        });
      }
    }
    
    return days;
  };

  const weekData = getHistoricalData();
  const totalFocusTime = weekData.reduce((acc, day) => acc + day.focusMinutes, 0);
  const completedDays = weekData.filter(day => day.completed).length;
  const totalNotes = weekData.reduce((acc, day) => acc + day.notesCount, 0);
  const currentStreak = state.user?.streak || 0;

  const handleExportPDF = () => {
    // Mock PDF export - in real app would generate actual PDF
    const mockPDFContent = `
Focus Garden Daily Summary - ${new Date().toLocaleDateString()}

Tasks Completed: ${state.tasks.filter(t => t.done).length}/${state.tasks.length}
Focus Time: ${state.sessions.reduce((acc, s) => acc + (s.duration || 0), 0)} minutes
Notes: ${state.notes.length}
Mood: ${state.mood?.emoji || 'Not set'} ${state.mood?.word || ''}
Streak: ${state.user?.streak || 0} days

Plants in Garden: ${state.plants.length}
Level: ${state.user?.level || 1} (${state.user?.xp || 0} XP)
`;
    
    const blob = new Blob([mockPDFContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-garden-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    // Mock CSV export - in real app would generate actual CSV with historical data
    const csvContent = [
      'Date,Tasks Completed,Total Tasks,Focus Minutes,Notes,Mood,Completed',
      ...weekData.map(day => 
        `${day.date},${day.tasksCompleted},${day.totalTasks},${day.focusMinutes},${day.notesCount},${day.mood?.emoji || ''},${day.completed}`
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-garden-history-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">History</h1>
          <p className="text-muted-foreground">Track your progress and patterns</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <FileText className="w-4 h-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="w-4 h-4 mr-2" />
            CSV
          </Button>
        </div>
      </div>

      {/* Weekly Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{completedDays}</div>
            <div className="text-sm text-muted-foreground">Days Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary">{totalFocusTime}m</div>
            <div className="text-sm text-muted-foreground">Focus Time</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-accent">{totalNotes}</div>
            <div className="text-sm text-muted-foreground">Notes</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{currentStreak}</div>
            <div className="text-sm text-muted-foreground">Current Streak</div>
          </CardContent>
        </Card>
      </div>

      {/* Week Strip */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-1 md:gap-2">
            {weekData.map((day, index) => (
              <div key={day.date} className="flex-1 text-center">
                <div className="text-xs text-muted-foreground mb-1">{day.dayName}</div>
                <div 
                  className={`w-full h-12 md:h-16 rounded-lg flex items-center justify-center text-xs font-medium transition-colors ${
                    day.completed 
                      ? 'bg-accent text-accent-foreground' 
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <div>
                    <div className="text-lg">{day.completed ? '✅' : '⭕'}</div>
                    <div className="text-xs">{day.tasksCompleted}/{day.totalTasks}</div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-1">{day.dayNumber}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="premium-card grid w-full grid-cols-4 p-1 md:p-1.5 h-auto min-h-[44px] md:min-h-[48px] bg-white/95 dark:bg-card/95 backdrop-blur-md border border-primary/15 dark:border-primary/20 shadow-lg shadow-primary/5 dark:shadow-primary/10 rounded-2xl">
          <TabsTrigger 
            value="daily"
            data-active={activeTab === 'daily' ? 'true' : 'false'}
            className="history-tab-trigger flex items-center justify-center py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            Daily View
          </TabsTrigger>
          <TabsTrigger 
            value="insights"
            data-active={activeTab === 'insights' ? 'true' : 'false'}
            className="history-tab-trigger flex items-center justify-center py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            Insights
          </TabsTrigger>
          <TabsTrigger 
            value="notes"
            data-active={activeTab === 'notes' ? 'true' : 'false'}
            className="history-tab-trigger flex items-center justify-center py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            Recent Notes
          </TabsTrigger>
          <TabsTrigger 
            value="all-notes"
            data-active={activeTab === 'all-notes' ? 'true' : 'false'}
            className="history-tab-trigger flex items-center justify-center py-2.5 md:py-3 px-2 md:px-3 text-xs md:text-sm font-medium rounded-xl transition-all duration-75 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md hover:bg-primary/5 active:scale-95 touch-feedback"
          >
            All Notes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="history-tab-content space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Tasks</span>
                    <span className="font-medium">
                      {state.tasks.filter(t => t.done).length}/{state.tasks.length} completed
                    </span>
                  </div>
                  <div className="space-y-1">
                    {state.tasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between text-sm">
                        <span className={task.done ? 'line-through text-muted-foreground' : ''}>
                          {task.title}
                        </span>
                        <Badge variant={task.done ? "default" : "outline"} className="text-xs">
                          {task.estimateMin}m
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Focus Sessions</span>
                    <span className="font-medium">{state.sessions.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total Focus Time</span>
                    <span className="font-medium">
                      {state.sessions.reduce((acc, s) => acc + (s.duration || 0), 0)}m
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Notes Created</span>
                    <span className="font-medium">{state.notes.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Mood</span>
                    <span className="font-medium">
                      {state.mood ? `${state.mood.emoji} ${state.mood.word}` : 'Not set'}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="history-tab-content space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Weekly Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Productivity Patterns</h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      • Start tracking focus sessions to see your productivity patterns
                    </p>
                    <p className="text-muted-foreground">
                      • Track your mood to discover your optimal focus times
                    </p>
                    <p className="text-muted-foreground">
                      • Complete focus sessions to see your daily productivity metrics
                    </p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3">Streak Performance</h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      • Current streak: {currentStreak} days
                    </p>
                    <p className="text-muted-foreground">
                      • Weekly completion rate: {Math.round((completedDays / 7) * 100)}%
                    </p>
                    <p className="text-muted-foreground">
                      • Plants collected this week: {state.plants.length}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="history-tab-content space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-secondary" />
                Recent Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {state.notes.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No notes yet. Add notes during your focus sessions to capture insights and ideas!
                  </p>
                ) : (
                  state.notes.slice(0, 10).map((note) => (
                    <div key={note.id} className="border-l-4 border-primary pl-4 py-2 group">
                      <div className="flex items-start gap-2 mb-1">
                        <div className="flex gap-1">
                          {note.tags.map((tag, index) => (
                            <span key={index} className="text-sm">{tag}</span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 ml-auto">
                          <span className="text-xs text-muted-foreground">
                            {note.createdAt.toLocaleDateString()} at{' '}
                            {note.createdAt.toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          <div className="opacity-70 group-hover:opacity-100 transition-opacity">
                            <NoteActions note={note} />
                          </div>
                        </div>
                      </div>
                      <p className="text-sm">{note.text}</p>
                      {note.taskId && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Task: {state.tasks.find(t => t.id === note.taskId)?.title || 'Unknown'}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all-notes" className="history-tab-content">
          <NotesView />
        </TabsContent>
      </Tabs>
    </div>
  );
}