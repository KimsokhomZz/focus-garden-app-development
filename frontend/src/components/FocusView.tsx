import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Target, StickyNote, Maximize2, Clock, Music, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { useApp } from '../contexts/AppContext';
import { useNotifications } from './NotificationSystem';
import { generateId } from '../utils/localStorage';
import { SprigFocus } from './Sprig';
import { Note, NoteTag } from '../types';
import { NoteActions } from './NoteActions';
import { FocusMusicPlayer } from './FocusMusicPlayer';

interface FocusViewProps {
  selectedTaskId?: string;
}

function FocusView({ selectedTaskId }: FocusViewProps) {
  const { state, dispatch, timerState, setTimerState } = useApp();
  const { showTimerComplete, showXPGain, showTaskComplete } = useNotifications();
  const [goal, setGoal] = useState('');
  const [noteText, setNoteText] = useState('');
  const [selectedTags, setSelectedTags] = useState<NoteTag[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showMusicPanel, setShowMusicPanel] = useState(false);
  const [musicPlayerSize, setMusicPlayerSize] = useState<'compact' | 'full'>('compact');
  const [isLoading, setIsLoading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<'starting' | 'pausing' | 'resuming' | 'resetting' | 'completing' | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const availableTasks = state.tasks.filter(task => !task.done);
  const currentTask = timerState.currentTask;
  const totalSeconds = state.settings.pomodoroMinutes * 60;
  const progressPercent = ((totalSeconds - timerState.timeRemaining) / totalSeconds) * 100;

  // Enhanced timer effect with better cleanup
  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (timerState.status === 'running') {
      intervalRef.current = setInterval(() => {
        setTimerState(prev => {
          if (prev.timeRemaining <= 1) {
            // Timer completed - mark as completed but don't handle completion here
            return {
              ...prev,
              status: 'completed',
              timeRemaining: 0,
            };
          }
          
          return {
            ...prev,
            timeRemaining: prev.timeRemaining - 1,
          };
        });
      }, 1000);
    }
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState.status, setTimerState]);

  // Handle timer completion when status changes to 'completed'
  useEffect(() => {
    if (timerState.status === 'completed' && timerState.session && currentTask) {
      const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
      dispatch({ 
        type: 'END_SESSION', 
        sessionId: timerState.session.id, 
        duration 
      });
      dispatch({ type: 'ADD_XP', amount: 25 });
      
      // Auto-complete task if session ran full duration
      dispatch({ type: 'COMPLETE_TASK', taskId: currentTask.id });
      showTaskComplete(currentTask.title, 15);
      
      // Show timer completion notification
      showTimerComplete(currentTask.title, duration);
      
      // Reset timer state after a brief delay
      setTimeout(() => {
        setTimerState({
          status: 'idle',
          currentTask: null,
          timeRemaining: totalSeconds,
          goal: '',
          session: null,
        });
      }, 1000);
    }
  }, [timerState.status, timerState.session, currentTask, totalSeconds, dispatch, showTimerComplete, showTaskComplete, setTimerState]);

  const handleStartTimer = useCallback(async (taskId?: string) => {
    if (actionInProgress || timerState.status === 'running') return;

    try {
      setActionInProgress('starting');
      setIsLoading(true);

      const task = taskId 
        ? state.tasks.find(t => t.id === taskId)
        : availableTasks[0];
        
      if (!task) {
        console.warn('No task available to start timer');
        return;
      }

      const sessionId = generateId('session');
      
      // Dispatch session start
      dispatch({
        type: 'START_SESSION',
        taskId: task.id,
        goal: goal.trim() || undefined,
      });

      // Update timer state with smooth transition
      await new Promise(resolve => {
        requestAnimationFrame(() => {
          setTimerState({
            status: 'running',
            currentTask: task,
            timeRemaining: totalSeconds,
            goal: goal.trim(),
            session: {
              id: sessionId,
              taskId: task.id,
              start: new Date(),
              goal: goal.trim() || undefined,
            },
          });
          
          // Brief delay for smooth UX
          setTimeout(resolve, 100);
        });
      });

      console.log(`Timer started for task: ${task.title}`);
      
    } catch (error) {
      console.error('Error starting timer:', error);
    } finally {
      setActionInProgress(null);
      setIsLoading(false);
    }
  }, [actionInProgress, timerState.status, state.tasks, availableTasks, goal, totalSeconds, dispatch, setTimerState]);

  // Enhanced auto-start timer when a task is selected from navigation
  useEffect(() => {
    if (selectedTaskId && timerState.status === 'idle' && !actionInProgress) {
      const task = state.tasks.find(t => t.id === selectedTaskId);
      if (task && !task.done) {
        console.log('Auto-starting timer for selected task:', task.title);
        // Use setTimeout to ensure smooth transition
        setTimeout(() => {
          handleStartTimer(selectedTaskId);
        }, 100);
      }
    }
  }, [selectedTaskId, timerState.status, state.tasks, actionInProgress, handleStartTimer]);

  const handlePauseTimer = useCallback(async () => {
    if (actionInProgress || timerState.status !== 'running') return;

    try {
      setActionInProgress('pausing');
      
      await new Promise(resolve => {
        requestAnimationFrame(() => {
          setTimerState(prev => ({ ...prev, status: 'paused' }));
          setTimeout(resolve, 50);
        });
      });

      console.log('Timer paused successfully');
      
    } catch (error) {
      console.error('Error pausing timer:', error);
    } finally {
      setActionInProgress(null);
    }
  }, [actionInProgress, timerState.status, setTimerState]);

  const handleResumeTimer = useCallback(async () => {
    if (actionInProgress || timerState.status !== 'paused') return;

    try {
      setActionInProgress('resuming');
      
      await new Promise(resolve => {
        requestAnimationFrame(() => {
          setTimerState(prev => ({ ...prev, status: 'running' }));
          setTimeout(resolve, 50);
        });
      });

      console.log('Timer resumed successfully');
      
    } catch (error) {
      console.error('Error resuming timer:', error);
    } finally {
      setActionInProgress(null);
    }
  }, [actionInProgress, timerState.status, setTimerState]);

  const handleResetTimer = useCallback(async () => {
    if (actionInProgress) return;

    try {
      setActionInProgress('resetting');
      setIsLoading(true);

      // Clean up existing session
      if (timerState.session) {
        const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
        dispatch({ 
          type: 'END_SESSION', 
          sessionId: timerState.session.id, 
          duration 
        });
      }

      // Clear any running intervals
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      await new Promise(resolve => {
        requestAnimationFrame(() => {
          setTimerState({
            status: 'idle',
            currentTask: null,
            timeRemaining: totalSeconds,
            goal: '',
            session: null,
          });
          
          setGoal('');
          setTimeout(resolve, 100);
        });
      });

      console.log('Timer reset successfully');
      
    } catch (error) {
      console.error('Error resetting timer:', error);
    } finally {
      setActionInProgress(null);
      setIsLoading(false);
    }
  }, [actionInProgress, timerState.session, totalSeconds, dispatch, setTimerState]);

  const handleCompleteTimer = useCallback(async () => {
    if (actionInProgress || !timerState.session || !currentTask) return;

    try {
      setActionInProgress('completing');
      setIsLoading(true);

      // Calculate duration and complete session
      const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
      
      // Complete the session
      dispatch({ 
        type: 'END_SESSION', 
        sessionId: timerState.session.id, 
        duration 
      });
      
      // Award XP
      dispatch({ type: 'ADD_XP', amount: 25 });
      
      // Complete the task
      dispatch({ type: 'COMPLETE_TASK', taskId: currentTask.id });
      
      // Clear any running intervals
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Show notifications
      showTimerComplete(currentTask.title, duration);
      showTaskComplete(currentTask.title, 15);

      // Reset timer state with delay for smooth UX
      await new Promise(resolve => {
        setTimeout(() => {
          setTimerState({
            status: 'idle',
            currentTask: null,
            timeRemaining: totalSeconds,
            goal: '',
            session: null,
          });
          resolve(true);
        }, 1000);
      });

      console.log(`Timer completed for task: ${currentTask.title}, duration: ${duration}m`);
      
    } catch (error) {
      console.error('Error completing timer:', error);
    } finally {
      setActionInProgress(null);
      setIsLoading(false);
    }
  }, [actionInProgress, timerState.session, currentTask, totalSeconds, dispatch, showTimerComplete, showTaskComplete, setTimerState]);

  const handleAddNote = () => {
    if (!noteText.trim() || !currentTask) return;

    const note: Note = {
      id: generateId('note'),
      taskId: currentTask.id,
      sessionId: timerState.session?.id,
      text: noteText.trim(),
      tags: selectedTags,
      createdAt: new Date(),
    };

    dispatch({ type: 'ADD_NOTE', note });
    dispatch({ type: 'ADD_XP', amount: 5 });
    showXPGain(5, 'Note added');
    
    setNoteText('');
    setSelectedTags([]);
  };

  const toggleTag = (tag: NoteTag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Circular progress calculation
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const noteTags: NoteTag[] = ['💡', '🚧', '✅', '⚡', '🔥', '💭'];

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 fullscreen-bg z-50 flex items-center justify-center">
        <div className="text-center space-y-12 px-8">
          {/* Circular Progress */}
          <div className="relative">
            <svg 
              className="transform -rotate-90 w-80 h-80 mx-auto"
              viewBox="0 0 280 280"
            >
              {/* Background circle */}
              <circle
                cx="140"
                cy="140"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-border"
              />
              {/* Progress circle */}
              <circle
                cx="140"
                cy="140"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className={`text-primary transition-all duration-1000 ease-out circular-progress ${
                  timerState.status === 'running' ? 'active' : ''
                }`}
              />
            </svg>
            
            {/* Center content */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4">
                <SprigFocus size="lg" className={timerState.status === 'running' ? 'animate-pulse' : ''} />
                <div className="text-7xl font-light text-primary tracking-tight timer-digits">
                  {formatTime(timerState.timeRemaining)}
                </div>
                <div className="text-lg text-primary/80 font-medium">
                  {Math.round(progressPercent)}% Complete
                </div>
              </div>
            </div>
          </div>

          {/* Task info */}
          <div className="space-y-4 max-w-lg mx-auto">
            {currentTask && (
              <h2 className="text-2xl text-foreground font-medium">{currentTask.title}</h2>
            )}
            {timerState.goal && (
              <p className="text-lg text-muted-foreground italic">"{timerState.goal}"</p>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-6 justify-center flex-wrap">
            {timerState.status === 'running' && (
              <Button size="lg" variant="outline" onClick={handlePauseTimer} className="touch-feedback">
                <Pause className="w-6 h-6" />
              </Button>
            )}
            {timerState.status === 'paused' && (
              <Button size="lg" onClick={handleResumeTimer} className="touch-feedback">
                <Play className="w-6 h-6" />
              </Button>
            )}
            <Button 
              size="lg" 
              variant="outline" 
              onClick={() => setShowMusicPanel(!showMusicPanel)} 
              className={`touch-feedback ${showMusicPanel ? 'border-primary bg-primary/10 text-primary' : ''}`}
            >
              <Music className="w-6 h-6" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => setIsFullscreen(false)} className="touch-feedback">
              Exit Fullscreen
            </Button>
          </div>

          {/* Fullscreen Music Player */}
          {showMusicPanel && (
            <div className="max-w-lg mx-auto">
              <FocusMusicPlayer 
                isActive={true} 
                size="compact"
                onToggle={() => setShowMusicPanel(false)}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-4 md:pb-6 max-w-3xl mx-auto">
      {/* Timer Card */}
      <Card className={`premium-card border-2 transition-all duration-300 ${
        timerState.status === 'running' 
          ? 'border-primary/40 shadow-lg shadow-primary/10' 
          : 'border-primary/20'
      }`}>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3">
            <div className={`p-2 rounded-full transition-all duration-300 ${
              timerState.status === 'running' 
                ? 'bg-primary/20 text-primary' 
                : 'bg-primary/10 text-primary'
            }`}>
              <Target className="w-5 h-5" />
            </div>
            <span className="text-xl">Focus Session</span>
            {timerState.status !== 'idle' && (
              <Badge variant="secondary" className="ml-auto">
                <Clock className="w-3 h-3 mr-1" />
                {state.settings.pomodoroMinutes}m
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Task Selection */}
          {timerState.status === 'idle' && (
            <div className="space-y-6">
              <div>
                <label className="block font-medium mb-4 text-lg">Choose your focus task</label>
                <div className="space-y-3">
                  {availableTasks.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Target className="w-8 h-8 text-primary/50" />
                      </div>
                      <p className="text-muted-foreground">
                        No tasks available. Add some tasks first!
                      </p>
                    </div>
                  ) : (
                    availableTasks.map((task, index) => (
                      <Card 
                        key={task.id}
                        className={`premium-card cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-[1.02] touch-feedback stagger-item ${
                          selectedTaskId === task.id 
                            ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' 
                            : 'hover:bg-accent/30 hover:border-primary/30'
                        }`}
                        onClick={() => handleStartTimer(task.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-3 h-3 rounded-full transition-colors ${
                                selectedTaskId === task.id ? 'bg-primary' : 'bg-muted-foreground/30'
                              }`} />
                              <span className="font-medium">{task.title}</span>
                            </div>
                            <Badge variant="secondary" className="bg-accent/50">
                              <Clock className="w-3 h-3 mr-1" />
                              {task.estimateMin}m
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block font-medium">Session goal (optional)</label>
                <Input
                  placeholder="What do you want to accomplish in this session?"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="text-base py-3"
                />
                <p className="text-sm text-muted-foreground">
                  Setting a specific goal helps you stay focused and motivated
                </p>
              </div>
            </div>
          )}

          {/* Active Timer */}
          {timerState.status !== 'idle' && (
            <div className="space-y-8">
              {/* Enhanced Timer Display */}
              <div className="text-center space-y-6">
                {/* Circular Progress */}
                <div className="relative mx-auto w-60 h-60">
                  <svg 
                    className="transform -rotate-90 w-full h-full"
                    viewBox="0 0 240 240"
                  >
                    {/* Background circle */}
                    <circle
                      cx="120"
                      cy="120"
                      r="100"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="none"
                      className="text-border/50"
                    />
                    {/* Progress circle */}
                    <circle
                      cx="120"
                      cy="120"
                      r="100"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="none"
                      strokeDasharray={628} // 2 * π * 100
                      strokeDashoffset={628 - (progressPercent / 100) * 628}
                      strokeLinecap="round"
                      className={`text-primary transition-all duration-1000 ease-out circular-progress ${
                        timerState.status === 'running' ? 'active' : ''
                      }`}
                    />
                  </svg>
                  
                  {/* Center content */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-2">
                      <div className="text-4xl font-light text-primary tracking-tight timer-digits">
                        {formatTime(timerState.timeRemaining)}
                      </div>
                      <div className="text-sm text-primary/70 font-medium">
                        {Math.round(progressPercent)}% Complete
                      </div>
                    </div>
                  </div>
                </div>

                {/* Task info */}
                <div className="space-y-3">
                  {currentTask && (
                    <h3 className="text-xl font-medium text-foreground">{currentTask.title}</h3>
                  )}
                  {timerState.goal && (
                    <p className="text-muted-foreground italic bg-card border border-border px-4 py-2 rounded-lg inline-block">
                      "{timerState.goal}"
                    </p>
                  )}
                </div>
              </div>

              {/* Enhanced Controls */}
              <div className="flex flex-wrap items-center gap-3 justify-center">
                {timerState.status === 'running' && (
                  <Button 
                    size="lg" 
                    variant="outline" 
                    onClick={handlePauseTimer}
                    className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                )}
                
                {timerState.status === 'paused' && (
                  <Button 
                    size="lg" 
                    onClick={handleResumeTimer}
                    className="touch-feedback flex-1 md:flex-none min-w-[120px] fab-pulse"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </Button>
                )}

                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={handleCompleteTimer}
                  className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                >
                  <SkipForward className="w-4 h-4 mr-2" />
                  Complete
                </Button>

                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={handleResetTimer}
                  className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>

                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => setShowMusicPanel(!showMusicPanel)}
                  className={`touch-feedback flex-1 md:flex-none min-w-[120px] ${showMusicPanel ? 'border-primary bg-primary/10 text-primary' : ''}`}
                >
                  <Music className="w-4 h-4 mr-2" />
                  Music
                </Button>

                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={() => setIsFullscreen(true)}
                  className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                >
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Fullscreen
                </Button>
              </div>

              {/* Mascot */}
              <div className="flex justify-center">
                <div className={`transition-transform duration-300 ${
                  timerState.status === 'running' ? 'scale-110' : 'scale-100'
                }`}>
                  <SprigFocus 
                    size="md" 
                    animate={timerState.status === 'running'}
                    className={timerState.status === 'running' ? 'mascot-cheer-animation' : ''}
                  />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Music Player Panel */}
      {showMusicPanel && (
        <div className="transition-all duration-500 ease-out transform translate-y-0 opacity-100">
          <FocusMusicPlayer 
            isActive={timerState.status !== 'idle'} 
            size="full"
            onToggle={() => setShowMusicPanel(false)}
          />
        </div>
      )}

      {/* Compact Music Player for Active Sessions */}
      {timerState.status !== 'idle' && !showMusicPanel && (
        <div className="transition-all duration-300 ease-out">
          <FocusMusicPlayer 
            isActive={true} 
            size="compact"
            onToggle={() => setShowMusicPanel(true)}
          />
        </div>
      )}

      {/* Quick Notes */}
      {timerState.status !== 'idle' && currentTask && (
        <Card className="premium-card border-secondary/30">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-secondary/10 text-secondary">
                <StickyNote className="w-5 h-5" />
              </div>
              <span className="text-xl">Quick Notes</span>
              <Badge variant="outline" className="ml-auto text-xs">
                +5 XP
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Enhanced Tag Selection */}
            <div>
              <label className="block font-medium mb-3">Add context tags</label>
              <div className="flex flex-wrap gap-2">
                {noteTags.map((tag, index) => (
                  <Button
                    key={tag}
                    size="sm"
                    variant={selectedTags.includes(tag) ? "default" : "outline"}
                    onClick={() => toggleTag(tag)}
                    className={`touch-feedback transition-all duration-200 stagger-item ${
                      selectedTags.includes(tag) ? 'scale-110 shadow-md' : 'hover:scale-105'
                    }`}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <span className="text-base">{tag}</span>
                  </Button>
                ))}
              </div>
            </div>
            
            {/* Enhanced Text Area */}
            <div className="space-y-2">
              <label className="block font-medium">Your thoughts</label>
              <Textarea
                placeholder="Jot down any thoughts, ideas, breakthroughs, or blockers..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={4}
                className="resize-none text-base leading-relaxed"
              />
            </div>
            
            {/* Enhanced Add Button */}
            <Button 
              onClick={handleAddNote}
              disabled={!noteText.trim()}
              className={`w-full touch-feedback transition-all duration-300 ${
                noteText.trim() ? 'shadow-md hover:shadow-lg' : ''
              }`}
              size="lg"
            >
              <StickyNote className="w-4 h-4 mr-2" />
              Add Note
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Recent Notes */}
      {currentTask && (
        <Card className="premium-card border-accent/40">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-accent/20 text-accent-foreground">
                <StickyNote className="w-5 h-5" />
              </div>
              <span className="text-xl">Session Notes</span>
              <Badge variant="outline" className="ml-auto">
                {state.notes.filter(note => note.taskId === currentTask.id).length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {state.notes
                .filter(note => note.taskId === currentTask.id)
                .slice(0, 3)
                .map((note, index) => (
                  <div 
                    key={note.id} 
                    className="p-4 bg-card rounded-xl border border-border group hover:shadow-md hover:border-accent/30 transition-all duration-300 stagger-item"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <div className="flex gap-1 flex-wrap">
                        {note.tags.map((tag, tagIndex) => (
                          <span key={tagIndex} className="text-lg">{tag}</span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3 ml-auto">
                        <span className="text-xs text-muted-foreground font-medium bg-background/50 px-2 py-1 rounded-full">
                          {note.createdAt.toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </span>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <NoteActions note={note} />
                        </div>
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed text-foreground">{note.text}</p>
                  </div>
                ))}
              
              {state.notes.filter(note => note.taskId === currentTask.id).length === 0 && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                    <StickyNote className="w-8 h-8 text-accent/50" />
                  </div>
                  <p className="text-muted-foreground">
                    No notes yet for this task
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Start capturing your thoughts and ideas!
                  </p>
                </div>
              )}

              {state.notes.filter(note => note.taskId === currentTask.id).length > 3 && (
                <div className="text-center pt-2">
                  <Button variant="ghost" size="sm" className="text-accent hover:text-accent hover:bg-accent/10">
                    <ChevronRight className="w-4 h-4 mr-1" />
                    View All Notes ({state.notes.filter(note => note.taskId === currentTask.id).length})
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default React.memo(FocusView);