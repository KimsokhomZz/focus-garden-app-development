import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Target, StickyNote, Maximize2, Clock, Music, ChevronRight, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { useApp } from '../contexts/AppContext';
import { useNotifications } from './EnhancedNotificationSystem';
import { generateId } from '../utils/localStorage';
import { SprigFocus } from './Sprig';
import { Note, NoteTag } from '../types';
import { NoteActions } from './NoteActions';
import { FocusMusicPlayer } from './FocusMusicPlayer';
import { QuickCelebration } from './QuickCelebration';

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
  const [isLoading, setIsLoading] = useState(false);
  const [celebration, setCelebration] = useState<{
    show: boolean;
    type: 'task' | 'level' | 'achievement' | 'xp';
    message: string;
  }>({
    show: false,
    type: 'task',
    message: ''
  });
  const [buttonStates, setButtonStates] = useState<{
    starting: string | null;
    pausing: boolean;
    resuming: boolean;
    resetting: boolean;
    completing: boolean;
  }>({
    starting: null,
    pausing: false,
    resuming: false,
    resetting: false,
    completing: false,
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const availableTasks = state.tasks.filter(task => !task.done);
  const currentTask = timerState.currentTask;
  const totalSeconds = state.settings.pomodoroMinutes * 60;
  const progressPercent = ((totalSeconds - timerState.timeRemaining) / totalSeconds) * 100;

  // Clean up intervals on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  // Enhanced timer effect with better cleanup
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    
    if (timerState.status === 'running') {
      intervalRef.current = setInterval(() => {
        setTimerState(prev => {
          if (prev.timeRemaining <= 1) {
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

  // Handle timer completion
  useEffect(() => {
    if (timerState.status === 'completed' && timerState.session && currentTask) {
      const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
      
      dispatch({ 
        type: 'END_SESSION', 
        sessionId: timerState.session.id, 
        duration 
      });
      dispatch({ type: 'ADD_XP', amount: 25 });
      dispatch({ type: 'COMPLETE_TASK', taskId: currentTask.id });
      
      // Show quick celebration
      setCelebration({
        show: true,
        type: 'task',
        message: 'Task Completed! 🎉'
      });

      showTaskComplete(currentTask.title, 15);
      showTimerComplete(currentTask.title, duration);
      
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

  // Enhanced start timer function
  const handleStartTimer = useCallback(async (taskId?: string) => {
    if (buttonStates.starting || timerState.status === 'running') return;

    const task = taskId 
      ? state.tasks.find(t => t.id === taskId)
      : availableTasks[0];
      
    if (!task) return;

    try {
      setButtonStates(prev => ({ ...prev, starting: task.id }));
      setIsLoading(true);

      const sessionId = generateId('session');
      
      dispatch({
        type: 'START_SESSION',
        taskId: task.id,
        goal: goal.trim() || undefined,
      });

      await new Promise(resolve => setTimeout(resolve, 200)); // Smooth UX delay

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

    } catch (error) {
      console.error('Error starting timer:', error);
    } finally {
      setButtonStates(prev => ({ ...prev, starting: null }));
      setIsLoading(false);
    }
  }, [buttonStates.starting, timerState.status, state.tasks, availableTasks, goal, totalSeconds, dispatch, setTimerState]);

  // Auto-start timer when task is selected
  useEffect(() => {
    if (selectedTaskId && timerState.status === 'idle' && !buttonStates.starting) {
      const task = state.tasks.find(t => t.id === selectedTaskId);
      if (task && !task.done) {
        setTimeout(() => {
          handleStartTimer(selectedTaskId);
        }, 100);
      }
    }
  }, [selectedTaskId, timerState.status, state.tasks, buttonStates.starting, handleStartTimer]);

  // Enhanced pause timer
  const handlePauseTimer = useCallback(async () => {
    if (buttonStates.pausing || timerState.status !== 'running') return;

    try {
      setButtonStates(prev => ({ ...prev, pausing: true }));
      await new Promise(resolve => setTimeout(resolve, 100));
      setTimerState(prev => ({ ...prev, status: 'paused' }));
    } catch (error) {
      console.error('Error pausing timer:', error);
    } finally {
      setButtonStates(prev => ({ ...prev, pausing: false }));
    }
  }, [buttonStates.pausing, timerState.status, setTimerState]);

  // Enhanced resume timer
  const handleResumeTimer = useCallback(async () => {
    if (buttonStates.resuming || timerState.status !== 'paused') return;

    try {
      setButtonStates(prev => ({ ...prev, resuming: true }));
      await new Promise(resolve => setTimeout(resolve, 100));
      setTimerState(prev => ({ ...prev, status: 'running' }));
    } catch (error) {
      console.error('Error resuming timer:', error);
    } finally {
      setButtonStates(prev => ({ ...prev, resuming: false }));
    }
  }, [buttonStates.resuming, timerState.status, setTimerState]);

  // Enhanced reset timer
  const handleResetTimer = useCallback(async () => {
    if (buttonStates.resetting) return;

    try {
      setButtonStates(prev => ({ ...prev, resetting: true }));

      if (timerState.session) {
        const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
        dispatch({ 
          type: 'END_SESSION', 
          sessionId: timerState.session.id, 
          duration 
        });
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      await new Promise(resolve => setTimeout(resolve, 200));

      setTimerState({
        status: 'idle',
        currentTask: null,
        timeRemaining: totalSeconds,
        goal: '',
        session: null,
      });
      setGoal('');
      
    } catch (error) {
      console.error('Error resetting timer:', error);
    } finally {
      setButtonStates(prev => ({ ...prev, resetting: false }));
    }
  }, [buttonStates.resetting, timerState.session, totalSeconds, dispatch, setTimerState]);

  // Enhanced complete timer
  const handleCompleteTimer = useCallback(async () => {
    if (buttonStates.completing || !timerState.session || !currentTask) return;

    try {
      setButtonStates(prev => ({ ...prev, completing: true }));

      const duration = Math.floor((totalSeconds - timerState.timeRemaining) / 60);
      
      dispatch({ 
        type: 'END_SESSION', 
        sessionId: timerState.session.id, 
        duration 
      });
      
      dispatch({ type: 'ADD_XP', amount: 25 });
      dispatch({ type: 'COMPLETE_TASK', taskId: currentTask.id });
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // Show quick celebration
      setCelebration({
        show: true,
        type: 'task',
        message: 'Amazing Focus! 🌟'
      });

      showTimerComplete(currentTask.title, duration);
      showTaskComplete(currentTask.title, 15);

      await new Promise(resolve => setTimeout(resolve, 1000));

      setTimerState({
        status: 'idle',
        currentTask: null,
        timeRemaining: totalSeconds,
        goal: '',
        session: null,
      });

    } catch (error) {
      console.error('Error completing timer:', error);
    } finally {
      setButtonStates(prev => ({ ...prev, completing: false }));
    }
  }, [buttonStates.completing, timerState.session, currentTask, totalSeconds, dispatch, showTimerComplete, showTaskComplete, setTimerState]);

  // Enhanced add note function
  const handleAddNote = useCallback(() => {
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
  }, [noteText, currentTask, timerState.session, selectedTags, dispatch, showXPGain]);

  const toggleTag = useCallback((tag: NoteTag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Circular progress calculation
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const noteTags: NoteTag[] = ['💡', '🚧', '✅', '⚡', '🔥', '💭'];

  // Loading indicator component
  const LoadingSpinner = ({ size = 16 }: { size?: number }) => (
    <Loader2 className={`w-${size/4} h-${size/4} animate-spin`} />
  );

  return (
    <>
      <div className="space-y-8 pb-4 md:pb-6 max-w-3xl mx-auto">
        {/* Enhanced Timer Card */}
        <Card className={`premium-card border-2 transition-all duration-300 ${
          timerState.status === 'running' 
            ? 'border-primary/40 shadow-lg shadow-primary/10' 
            : 'border-primary/20'
        } ${isLoading ? 'opacity-95' : ''}`}>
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
            {/* Enhanced Task Selection */}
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
                          className={`premium-card cursor-pointer transition-all duration-300 hover:shadow-md hover:scale-[1.01] touch-feedback stagger-item ${
                            selectedTaskId === task.id 
                              ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' 
                              : 'hover:bg-accent/30 hover:border-primary/30'
                          } ${buttonStates.starting === task.id ? 'opacity-75 scale-98' : ''}`}
                          onClick={() => handleStartTimer(task.id)}
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className={`w-3 h-3 rounded-full transition-all duration-200 ${
                                  selectedTaskId === task.id ? 'bg-primary' : 'bg-muted-foreground/30'
                                }`} />
                                <span className="font-medium">{task.title}</span>
                                {buttonStates.starting === task.id && (
                                  <LoadingSpinner size={16} />
                                )}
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
                    disabled={!!buttonStates.starting}
                    className="text-base py-3 enhanced-input"
                  />
                  <p className="text-sm text-muted-foreground">
                    Setting a specific goal helps you stay focused and motivated
                  </p>
                </div>
              </div>
            )}

            {/* Enhanced Active Timer */}
            {timerState.status !== 'idle' && (
              <div className="space-y-8">
                {/* Timer Display */}
                <div className="text-center space-y-6">
                  <div className="relative mx-auto w-60 h-60">
                    <svg 
                      className="transform -rotate-90 w-full h-full"
                      viewBox="0 0 240 240"
                    >
                      <circle
                        cx="120"
                        cy="120"
                        r="100"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="none"
                        className="text-border/50"
                      />
                      <circle
                        cx="120"
                        cy="120"
                        r="100"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="none"
                        strokeDasharray={628}
                        strokeDashoffset={628 - (progressPercent / 100) * 628}
                        strokeLinecap="round"
                        className={`text-primary transition-all duration-1000 ease-out circular-progress ${
                          timerState.status === 'running' ? 'active' : ''
                        }`}
                      />
                    </svg>
                    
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
                      disabled={buttonStates.pausing}
                      className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                    >
                      {buttonStates.pausing ? (
                        <LoadingSpinner size={16} />
                      ) : (
                        <Pause className="w-4 h-4 mr-2" />
                      )}
                      Pause
                    </Button>
                  )}
                  
                  {timerState.status === 'paused' && (
                    <Button 
                      size="lg" 
                      onClick={handleResumeTimer}
                      disabled={buttonStates.resuming}
                      className="touch-feedback flex-1 md:flex-none min-w-[120px] fab-pulse"
                    >
                      {buttonStates.resuming ? (
                        <LoadingSpinner size={16} />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      Resume
                    </Button>
                  )}

                  <Button 
                    size="lg" 
                    variant="outline" 
                    onClick={handleCompleteTimer}
                    disabled={buttonStates.completing || !currentTask}
                    className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                  >
                    {buttonStates.completing ? (
                      <LoadingSpinner size={16} />
                    ) : (
                      <CheckCircle className="w-4 h-4 mr-2" />
                    )}
                    Complete
                  </Button>

                  <Button 
                    size="lg" 
                    variant="outline" 
                    onClick={handleResetTimer}
                    disabled={buttonStates.resetting}
                    className="touch-feedback flex-1 md:flex-none min-w-[120px]"
                  >
                    {buttonStates.resetting ? (
                      <LoadingSpinner size={16} />
                    ) : (
                      <RotateCcw className="w-4 h-4 mr-2" />
                    )}
                    Reset
                  </Button>
                </div>

                {/* Enhanced Mascot */}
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
      </div>

      {/* Quick Celebration overlay */}
      <QuickCelebration
        show={celebration.show}
        type={celebration.type}
        message={celebration.message}
        onComplete={() => setCelebration({ show: false, type: 'task', message: '' })}
      />
    </>
  );
}

export default FocusView;