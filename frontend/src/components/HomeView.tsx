import React, { useState, useRef } from 'react';
import { Plus, Target, Flame, Info, TrendingUp, Heart, Brain, Calendar, Check, Clock, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useApp } from '../contexts/AppContext';
import { useNotifications } from './EnhancedNotificationSystem';
import { Task, EstimateOption } from '../types';
import { generateId } from '../utils/localStorage';

import { DraggableProgressCat } from './DraggableProgressCat';
import { NotificationBell } from './NotificationBell';


interface HomeViewProps {
  onStartFocus: (taskId: string) => void;
  onAddNote: (taskId: string) => void;
}



function HomeView({ onStartFocus, onAddNote }: HomeViewProps) {
  const { state, dispatch } = useApp();
  const { showXPGain, showLevelUp, showDayComplete, showStreak, showTaskComplete } = useNotifications();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskEstimate, setNewTaskEstimate] = useState<EstimateOption>(25);
  const [showAddTask, setShowAddTask] = useState(false);
  const progressCardRef = useRef<HTMLDivElement>(null);

  // Filter tasks for current day only
  const currentDayTasks = state.currentDay ? 
    state.tasks.filter(task => task.dayId === state.currentDay.id) : 
    state.tasks;
  
  const completedTasks = currentDayTasks.filter(task => task.done).length;
  const totalTasks = currentDayTasks.length;
  

  const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const allTasksComplete = totalTasks > 0 && completedTasks === totalTasks;

  const handleAddTask = () => {
    console.log('handleAddTask called');
    console.log('newTaskTitle:', newTaskTitle);
    console.log('state.user:', state.user);
    console.log('state.currentDay:', state.currentDay);
    
    if (!newTaskTitle.trim()) {
      console.log('Empty task title, returning');
      return;
    }
    
    // Ensure we have a currentDay - if not, this is a bug that needs fixing
    if (!state.currentDay) {
      console.error('No currentDay found - this should not happen');
      return;
    }

    const task: Task = {
      id: generateId('task'),
      dayId: state.currentDay.id,
      title: newTaskTitle.trim(),
      estimateMin: newTaskEstimate,
      done: false,
      order: currentDayTasks.length, // Use currentDayTasks length for proper ordering
      createdAt: new Date(),
    };

    console.log('Adding task:', task);
    dispatch({ type: 'ADD_TASK', task });
    dispatch({ type: 'ADD_XP', amount: 5 });
    showXPGain(5, 'New task added');
    
    setNewTaskTitle('');
    setNewTaskEstimate(25);
    setShowAddTask(false);
  };

  const handleCompleteDay = () => {
    if (allTasksComplete && !state.currentDay?.completed) {
      dispatch({ type: 'COMPLETE_DAY' });
      dispatch({ type: 'ADD_XP', amount: 50 });
      dispatch({ type: 'UPDATE_STREAK', increment: true });
      
      // Show notifications
      const newStreak = (state.user?.streak || 0) + 1;
      showDayComplete(totalTasks, 50);
      showStreak(newStreak, newStreak > (state.user?.streak || 0));
    }
  };

  const currentXp = state.user?.xp || 0;
  const currentLevel = state.user?.level || 1;
  const nextLevelXp = currentLevel * 100;
  const xpProgress = ((currentXp % 100) / 100) * 100;
  
  // Pie chart data for task completion
  const pieData = [
    { name: 'Completed', value: completedTasks, color: '#2BD89A' },
    { name: 'Remaining', value: totalTasks - completedTasks, color: '#E5E7EB' }
  ];

  // Get today's mood
  const todayMood = state.mood;
  const moodEmoji = todayMood?.emoji || '😐';
  const moodWord = todayMood?.word || 'Neutral';

  // Calculate focus time from recent sessions
  const today = new Date().toDateString();
  const todaySessions = state.sessions.filter(session => 
    session.end && new Date(session.start).toDateString() === today
  );
  const totalFocusTime = todaySessions.reduce((total, session) => total + (session.duration || 0), 0);

  return (
    <TooltipProvider>
      <div className="space-y-6 md:space-y-6 pb-4 md:pb-6">
        {/* Header with greeting and stats */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Good day!</h1>
            <p className="text-muted-foreground">
              {allTasksComplete 
                ? "All tasks complete! 🌱" 
                : `${completedTasks}/${totalTasks} tasks done`}
            </p>
          </div>
          <NotificationBell hasUnread={state.notifications?.some(n => !n.read) || false} />
        </div>

        {/* Dashboard Cards Grid with Enhanced Cat Space */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-6 mt-16 md:mt-20">
          {/* Main Daily Progress Card with Pie Chart - Enhanced wrapper for cat visibility */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2 relative overflow-visible" ref={progressCardRef}>
            {/* Draggable Progress Cat */}
            <DraggableProgressCat 
              allTasksComplete={allTasksComplete}
              completedTasks={completedTasks}
              totalTasks={totalTasks}
              mood={todayMood}
              className="overflow-visible"
              containerRef={progressCardRef}
            />
            <Card className="border-2 border-primary/20 relative overflow-visible">
              <CardHeader className="pb-2 pt-8 md:pt-10 lg:pt-12">
              <CardTitle className="flex items-center gap-2 text-primary text-base md:text-lg">
                <Target className="w-5 h-5" />
                Daily Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                {/* Left side - Pie Chart and Main Stats */}
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 md:w-28 md:h-28 relative">
                      {totalTasks > 0 ? (
                        <>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={30}
                                outerRadius={44}
                                paddingAngle={totalTasks === completedTasks ? 0 : 2}
                                dataKey="value"
                                strokeWidth={0}
                              >
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-xl md:text-2xl font-bold text-primary">{completedTasks}</span>
                            <span className="text-xs text-muted-foreground -mt-1">of {totalTasks}</span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center border-2 border-dashed border-primary/30 rounded-full">
                          <span className="text-xl md:text-2xl font-bold text-muted-foreground">0</span>
                          <span className="text-xs text-muted-foreground -mt-1">tasks</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <div className="text-2xl md:text-3xl font-bold text-primary">{Math.round(progressPercent)}%</div>
                      <div className="text-sm text-muted-foreground">Complete</div>
                    </div>
                    {totalTasks > completedTasks && (
                      <div className="text-sm">
                        <span className="font-medium text-orange-600">{totalTasks - completedTasks}</span>
                        <span className="text-muted-foreground"> remaining</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Right side - Progress Bar and Action */}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Today's Progress</span>
                      <span className="text-sm text-primary font-bold">{completedTasks}/{totalTasks}</span>
                    </div>
                    <Progress value={progressPercent} className="h-3" />
                  </div>
                  
                  {allTasksComplete && !state.currentDay?.completed ? (
                    <Button 
                      onClick={handleCompleteDay}
                      className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                      size="sm"
                    >
                      🌱 Complete Day
                    </Button>
                  ) : !allTasksComplete && totalTasks > 0 ? (
                    <div className="text-center py-2">
                      <p className="text-sm text-muted-foreground">
                        Keep going! You're doing great 💪
                      </p>
                    </div>
                  ) : totalTasks === 0 ? (
                    <div className="text-center py-2">
                      <p className="text-sm text-muted-foreground">
                        Add tasks below to get started! 🚀
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </CardContent>
            </Card>
          </div>

          {/* Level Progress Card */}
          <Card className="premium-card border-2 border-secondary/20 relative overflow-hidden">
            <CardHeader className="pb-2 md:pb-3">
              <CardTitle className="flex items-center gap-2 text-secondary text-sm md:text-base">
                <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
                Level
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="space-y-2 md:space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xl md:text-2xl font-bold">{currentLevel}</span>
                  <Badge variant="secondary" className="bg-secondary/20 text-secondary text-xs">
                    {currentXp % 100}/{nextLevelXp % 100} XP
                  </Badge>
                </div>
                <Progress value={xpProgress} className="h-1.5 md:h-2" />
                <p className="text-xs text-muted-foreground">
                  {100 - (currentXp % 100)} XP to next level
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card className="premium-card border-2 border-orange-200 relative overflow-hidden">
            <CardHeader className="pb-2 md:pb-3">
              <CardTitle className="flex items-center gap-2 text-orange-600 text-sm md:text-base">
                <Flame className="w-4 h-4 md:w-5 md:h-5" />
                Streak
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="space-y-1 md:space-y-2">
                <div className="flex items-center gap-1 md:gap-2">
                  <span className="text-xl md:text-2xl font-bold text-orange-600">{state.user?.streak || 0}</span>
                  <span className="text-orange-500 text-sm md:text-base">🔥</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {state.user?.streak === 0 ? 'Start today!' : 'days in a row'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Mood Card */}
          <Card className="premium-card border-2 border-pink-200 relative overflow-hidden">
            <CardHeader className="pb-2 md:pb-3">
              <CardTitle className="flex items-center gap-2 text-pink-600 text-sm md:text-base">
                <Heart className="w-4 h-4 md:w-5 md:h-5" />
                Mood
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="space-y-1 md:space-y-2">
                <div className="flex items-center gap-1 md:gap-2">
                  <span className="text-xl md:text-2xl">{moodEmoji}</span>
                  <span className="font-medium text-pink-600 text-sm md:text-base truncate">{moodWord}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {todayMood ? 'Today\'s mood' : 'Track mood'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Focus Time Card */}
          <Card className="premium-card border-2 border-blue-200 relative overflow-hidden">
            <CardHeader className="pb-2 md:pb-3">
              <CardTitle className="flex items-center gap-2 text-blue-600 text-sm md:text-base">
                <Brain className="w-4 h-4 md:w-5 md:h-5" />
                Focus
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 px-4 sm:px-6 pb-4 sm:pb-6">
              <div className="space-y-1 md:space-y-2">
                <div className="flex items-center gap-1 md:gap-2">
                  <span className="text-xl md:text-2xl font-bold text-blue-600">{totalFocusTime}</span>
                  <span className="text-xs text-muted-foreground">min</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {totalFocusTime === 0 ? 'Start today!' : 'focused today'}
                </p>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Tasks Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Today's Tasks
              </h2>
              {currentDayTasks.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  💡 Click any task to start focusing
                </p>
              )}
            </div>
            <Button
              onClick={() => setShowAddTask(true)}
              size="sm"
              className="bg-primary hover:bg-primary/90 active:scale-95 transition-all duration-200"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Task
            </Button>
          </div>

          {/* Add Task Form */}
          {showAddTask && (
            <Card className="premium-card border-2 border-dashed border-primary/30 bg-gradient-to-r from-primary/5 to-transparent">
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-3">
                  <Input
                    placeholder="What needs to be done?"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddTask();
                      if (e.key === 'Escape') setShowAddTask(false);
                    }}
                    autoFocus
                    className="border-primary/20 focus:border-primary/40"
                  />
                  <div className="flex items-center gap-3">
                    <Select 
                      value={newTaskEstimate.toString()} 
                      onValueChange={(value) => setNewTaskEstimate(parseInt(value) as EstimateOption)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 min</SelectItem>
                        <SelectItem value="25">25 min</SelectItem>
                        <SelectItem value="45">45 min</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex gap-2 ml-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAddTask(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleAddTask}
                        disabled={!newTaskTitle.trim()}
                        className="bg-primary hover:bg-primary/90"
                      >
                        Add Task
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Task List */}
          <div className="space-y-3">
            {currentDayTasks.length === 0 ? (
              <Card className="premium-card border-dashed stagger-item bg-gradient-to-br from-muted/50 to-transparent">
                <CardContent className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4 sm:px-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Calendar className="w-8 h-8 text-primary/50" />
                  </div>
                  <h3 className="font-medium text-foreground mb-2">No tasks yet today</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add your first task to start growing your garden! 🌱
                  </p>
                  <Button
                    onClick={() => setShowAddTask(true)}
                    variant="outline"
                    size="sm"
                    className="border-primary/30 text-primary hover:bg-primary/5"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Task
                  </Button>
                </CardContent>
              </Card>
            ) : (
              currentDayTasks.map((task, index) => (
                <div key={task.id} className="stagger-item" style={{ animationDelay: `${index * 0.1}s` }}>
                  <Card 
                    className={`
                      task-card-clickable premium-card 
                      ${task.done ? 'opacity-60' : 'cursor-pointer'}
                    `}
                    onClick={() => !task.done && onStartFocus(task.id)}
                    tabIndex={task.done ? -1 : 0}
                    role="button"
                    aria-label={task.done ? `Completed task: ${task.title}` : `Focus on task: ${task.title}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        {/* Checkbox */}
                        <button
                          className={`
                            flex-shrink-0 w-6 h-6 mt-0.5 rounded-full flex items-center justify-center border-2
                            transition-colors duration-200
                            ${task.done 
                              ? 'bg-primary border-primary text-white' 
                              : 'border-gray-300 hover:border-primary'
                            }
                          `}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!task.done) {
                              dispatch({ type: 'COMPLETE_TASK', taskId: task.id });
                              dispatch({ type: 'ADD_XP', amount: 15 });
                              showTaskComplete(task.title, 15);
                            }
                          }}
                          disabled={task.done}
                          aria-label={task.done ? 'Task completed' : 'Mark task as complete'}
                        >
                          {task.done && <Check className="w-3.5 h-3.5" />}
                        </button>

                        {/* Task content */}
                        <div className="flex-1 min-w-0">
                          <h3 className={`
                            leading-tight mb-2
                            ${task.done 
                              ? 'line-through text-muted-foreground' 
                              : 'text-foreground'
                            }
                          `}>
                            {task.title}
                          </h3>
                          
                          <div className="flex items-center gap-2">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted text-muted-foreground text-xs">
                              <Clock className="w-3 h-3" />
                              <span>{task.estimateMin}m</span>
                            </div>
                            
                            {!task.done && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddNote(task.id);
                                }}
                                className="h-6 px-2 text-xs"
                              >
                                <FileText className="w-3 h-3 mr-1" />
                                Note
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))
            )}
          </div>
        </div>


      </div>
    </TooltipProvider>
  );
}

export default HomeView;