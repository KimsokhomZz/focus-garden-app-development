import React, { useState } from 'react';
import { Heart, TrendingUp, Star, Award, X, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { useApp } from '../contexts/AppContext';
import { generateId } from '../utils/localStorage';

interface ConfidenceEntry {
  id: string;
  level: number;
  note: string;
  timestamp: Date;
  dayId: string;
}

interface ConfidenceTrackerProps {
  compact?: boolean;
  onClose?: () => void;
}

function ConfidenceTracker({ compact = false, onClose }: ConfidenceTrackerProps) {
  const { state, dispatch } = useApp();
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [isExpanded, setIsExpanded] = useState(!compact);

  // Get current confidence level and calculate real progress
  const getConfidenceStats = () => {
    // Mock implementation - in real app, would calculate from actual confidence entries
    const recentEntries = [4, 3, 5, 4, 4, 3, 4]; // Last 7 days of confidence ratings
    const currentLevel = Math.round(recentEntries.reduce((a, b) => a + b, 0) / recentEntries.length);
    const progressToNext = ((currentLevel / 6) * 100) % 100 || (currentLevel === 6 ? 100 : 75);
    
    // Calculate growth trend
    const firstHalf = recentEntries.slice(0, Math.floor(recentEntries.length / 2));
    const secondHalf = recentEntries.slice(Math.floor(recentEntries.length / 2));
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    const weeklyGrowth = Math.round(((secondAvg - firstAvg) / firstAvg) * 100);
    
    return {
      currentLevel,
      currentProgress: Math.round(progressToNext),
      weeklyGrowth,
      totalEntries: recentEntries.length
    };
  };
  
  const { currentLevel, currentProgress, weeklyGrowth, totalEntries } = getConfidenceStats();
  
  const confidenceLevels = [
    { level: 1, emoji: '😔', label: 'Low', color: 'from-red-100 to-red-200', textColor: 'text-red-700' },
    { level: 2, emoji: '😐', label: 'Uncertain', color: 'from-orange-100 to-orange-200', textColor: 'text-orange-700' },
    { level: 3, emoji: '🙂', label: 'Okay', color: 'from-yellow-100 to-yellow-200', textColor: 'text-yellow-700' },
    { level: 4, emoji: '😊', label: 'Good', color: 'from-green-100 to-green-200', textColor: 'text-green-700' },
    { level: 5, emoji: '😄', label: 'Great', color: 'from-blue-100 to-blue-200', textColor: 'text-blue-700' },
    { level: 6, emoji: '🌟', label: 'Excellent', color: 'from-purple-100 to-purple-200', textColor: 'text-purple-700' },
  ];

  const encouragingMessages = [
    "Like a butterfly emerging from its cocoon, your confidence is beautifully transforming.",
    "Each small step forward is building your confidence wings stronger.",
    "Your growth journey is unique and valuable, just like a butterfly's metamorphosis.",
    "Notice how you're handling challenges with more grace and inner strength each day.",
    "You're developing beautiful resilience with every experience and transformation.",
    "Your confidence is blossoming through consistent self-awareness and growth.",
  ];

  const handleSaveConfidence = () => {
    if (!selectedLevel || !state.currentDay) return;

    const entry: ConfidenceEntry = {
      id: generateId('confidence'),
      level: selectedLevel,
      note: note.trim(),
      timestamp: new Date(),
      dayId: state.currentDay.id,
    };

    // Store confidence entry in app state (would be implemented with proper state management)
    console.log('Saving confidence entry:', entry);
    
    // Award XP based on confidence level (higher confidence = more XP)
    const xpReward = selectedLevel * 2 + 5; // 7-17 XP range
    dispatch({ type: 'ADD_XP', amount: xpReward });

    // Reset form
    setSelectedLevel(null);
    setNote('');
    
    if (compact && onClose) {
      onClose();
    }
  };

  // Beautiful Butterfly Character component that represents transformation and confidence
  const ButterflyCharacter = ({ size = 'normal', expression = 'happy' }: { 
    size?: 'normal' | 'compact';
    expression?: 'happy' | 'calm' | 'confident' | 'growing' | 'radiant' | 'peaceful';
  }) => {
    const isCompact = size === 'compact';
    const containerSize = isCompact ? 'w-20 h-16' : 'w-24 h-20';
    const wingWidth = isCompact ? 'w-4' : 'w-5';
    const bodyHeight = isCompact ? 'h-12' : 'h-16';
    
    // Expression-based wing colors and patterns
    const getWingStyle = () => {
      switch (expression) {
        case 'confident':
          return {
            topWing: 'from-purple-400 via-indigo-400 to-blue-400',
            bottomWing: 'from-pink-300 via-purple-300 to-blue-300',
            pattern: 'from-white/30 to-transparent',
            sparkles: ['✨', '💫', '⭐']
          };
        case 'radiant':
          return {
            topWing: 'from-yellow-300 via-orange-400 to-pink-400',
            bottomWing: 'from-pink-300 via-orange-300 to-yellow-300',
            pattern: 'from-white/40 to-transparent',
            sparkles: ['🌟', '✨', '💖']
          };
        case 'growing':
          return {
            topWing: 'from-green-300 via-emerald-400 to-teal-400',
            bottomWing: 'from-green-200 via-emerald-300 to-teal-300',
            pattern: 'from-white/35 to-transparent',
            sparkles: ['🌱', '✨', '🌿']
          };
        case 'peaceful':
          return {
            topWing: 'from-blue-200 via-indigo-300 to-purple-300',
            bottomWing: 'from-blue-100 via-indigo-200 to-purple-200',
            pattern: 'from-white/30 to-transparent',
            sparkles: ['💙', '✨', '💜']
          };
        case 'calm':
          return {
            topWing: 'from-violet-300 via-purple-300 to-pink-300',
            bottomWing: 'from-violet-200 via-purple-200 to-pink-200',
            pattern: 'from-white/25 to-transparent',
            sparkles: ['🦋', '💜', '🌸']
          };
        default: // happy
          return {
            topWing: 'from-pink-400 via-purple-400 to-indigo-400',
            bottomWing: 'from-pink-300 via-purple-300 to-indigo-300',
            pattern: 'from-white/35 to-transparent',
            sparkles: ['🦋', '💖', '✨']
          };
      }
    };
    
    const wingStyle = getWingStyle();
    const animationClass = expression === 'confident' ? 'confidence-energetic' : 'confidence-gentle';
    
    return (
      <div className="relative p-3">
        <div 
          className={`relative ${containerSize} flex items-center justify-center overflow-visible`}
          style={{
            animation: `${animationClass} 3s ease-in-out infinite`
          }}
        >
          {/* Top Wings */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 flex gap-1">
            {/* Left Top Wing */}
            <div 
              className={`${wingWidth} h-6 bg-gradient-to-br ${wingStyle.topWing} rounded-full transform -rotate-45 origin-bottom-right shadow-lg`}
              style={{ transformOrigin: '100% 100%' }}
            >
              <div className={`absolute inset-1 bg-gradient-to-br ${wingStyle.pattern} rounded-full`} />
              <div className="absolute top-1 right-1 w-1 h-1 bg-white/60 rounded-full" />
              <div className="absolute bottom-1 left-1 w-0.5 h-0.5 bg-white/40 rounded-full" />
            </div>
            
            {/* Right Top Wing */}
            <div 
              className={`${wingWidth} h-6 bg-gradient-to-bl ${wingStyle.topWing} rounded-full transform rotate-45 origin-bottom-left shadow-lg`}
              style={{ transformOrigin: '0% 100%' }}
            >
              <div className={`absolute inset-1 bg-gradient-to-bl ${wingStyle.pattern} rounded-full`} />
              <div className="absolute top-1 left-1 w-1 h-1 bg-white/60 rounded-full" />
              <div className="absolute bottom-1 right-1 w-0.5 h-0.5 bg-white/40 rounded-full" />
            </div>
          </div>
          
          {/* Bottom Wings */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex gap-2">
            {/* Left Bottom Wing */}
            <div 
              className={`w-3 h-4 bg-gradient-to-br ${wingStyle.bottomWing} rounded-full transform -rotate-30 origin-top-right shadow-md`}
              style={{ transformOrigin: '100% 0%' }}
            >
              <div className={`absolute inset-0.5 bg-gradient-to-br ${wingStyle.pattern} rounded-full`} />
              <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 bg-white/50 rounded-full" />
            </div>
            
            {/* Right Bottom Wing */}
            <div 
              className={`w-3 h-4 bg-gradient-to-bl ${wingStyle.bottomWing} rounded-full transform rotate-30 origin-top-left shadow-md`}
              style={{ transformOrigin: '0% 0%' }}
            >
              <div className={`absolute inset-0.5 bg-gradient-to-bl ${wingStyle.pattern} rounded-full`} />
              <div className="absolute top-0.5 left-0.5 w-0.5 h-0.5 bg-white/50 rounded-full" />
            </div>
          </div>
          
          {/* Butterfly Body */}
          <div className={`relative ${bodyHeight} w-1 bg-gradient-to-b from-gray-600 to-gray-800 rounded-full shadow-sm z-10`}>
            {/* Body segments */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-gray-700 rounded-full" />
            <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-1.5 h-1 bg-gray-600 rounded-full" />
            <div className="absolute top-5 left-1/2 transform -translate-x-1/2 w-1.5 h-1 bg-gray-700 rounded-full" />
            
            {/* Antennae */}
            <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
              <div className="w-0.5 h-2 bg-gray-800 rounded-full transform -rotate-12" />
              <div className="w-0.5 h-2 bg-gray-800 rounded-full transform rotate-12" />
            </div>
            
            {/* Antennae tips */}
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 flex gap-1">
              <div className="w-0.5 h-0.5 bg-yellow-400 rounded-full transform -translate-x-0.5" />
              <div className="w-0.5 h-0.5 bg-yellow-400 rounded-full transform translate-x-0.5" />
            </div>
          </div>
        </div>
        
        {/* Magical sparkles floating around */}
        <div 
          className="absolute -top-2 -right-1 text-sm opacity-70 select-none pointer-events-none"
          style={{ 
            animation: 'heart-float 2.5s ease-in-out infinite',
            fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'
          }}
        >
          <span role="img" aria-label="sparkle">
            {wingStyle.sparkles[0]}
          </span>
        </div>
        <div 
          className="absolute -bottom-1 -left-1 text-xs opacity-60 select-none pointer-events-none"
          style={{ 
            animation: 'heart-float 3s ease-in-out infinite', 
            animationDelay: '0.8s',
            fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'
          }}
        >
          <span role="img" aria-label="sparkle">
            {wingStyle.sparkles[1]}
          </span>
        </div>
        <div 
          className="absolute top-1 right-0 text-xs opacity-50 select-none pointer-events-none"
          style={{ 
            animation: 'heart-float 2.2s ease-in-out infinite', 
            animationDelay: '1.5s',
            fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif'
          }}
        >
          <span role="img" aria-label="sparkle">
            {wingStyle.sparkles[2]}
          </span>
        </div>
      </div>
    );
  };

  if (compact) {
    return (
      <Card className="premium-card bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200/50 dark:border-blue-700/30 overflow-hidden">
        <CardHeader className="pb-2 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-muted-foreground" />
              <CardTitle className="text-base">Confidence</CardTitle>
            </div>
            {onClose && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="w-6 h-6 p-0 rounded-full bg-white/50 hover:bg-white/70"
              >
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0 px-2 sm:px-4 pb-2 sm:pb-4">
          {/* Enhanced Character Interaction Area */}
          <div className="relative h-32 mb-4 flex items-center justify-center bg-gradient-to-r from-blue-100/30 via-cyan-50/50 to-purple-100/30 rounded-xl overflow-visible">
            {/* Transformation sparkles representing growth */}
            <div className="absolute top-3 left-8 w-2 h-2 bg-purple-200 rounded-full opacity-60 animate-pulse" />
            <div className="absolute bottom-4 right-8 w-1.5 h-1.5 bg-pink-200 rounded-full opacity-50 animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-5 right-12 w-1 h-1 bg-blue-300 rounded-full opacity-70 animate-pulse" style={{ animationDelay: '2s' }} />
            <div className="absolute bottom-6 left-12 w-1 h-1 bg-violet-300 rounded-full opacity-60 animate-pulse" style={{ animationDelay: '1.5s' }} />
            
            {/* Beautiful butterfly in the center representing confidence growth */}
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <ButterflyCharacter 
                size="compact" 
                expression={currentLevel >= 5 ? 'radiant' : currentLevel >= 4 ? 'confident' : currentLevel >= 3 ? 'growing' : 'peaceful'} 
              />
            </div>
            
            {/* Gentle confidence aura around butterfly */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-16 h-12 border border-purple-200/30 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-8 border border-pink-200/20 rounded-full animate-pulse" style={{ animationDelay: '1.2s' }} />
            </div>
          </div>

          {/* Dynamic Encouraging Message based on current level */}
          <div className="bg-white/80 dark:bg-card/80 rounded-lg p-3 mb-4 backdrop-blur-sm border border-white/50 dark:border-border/50">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {currentLevel >= 5 ? 
                "Your confidence is soaring! You're handling challenges with remarkable strength and grace." :
                currentLevel >= 4 ?
                "You're building solid confidence foundations. Each day brings new growth opportunities." :
                currentLevel >= 3 ?
                "You're making steady progress in your confidence journey. Keep nurturing your inner strength." :
                "Every small step matters. Your confidence is growing through self-awareness and patience."
              }
            </p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-blue-600 font-medium">Level {currentLevel} Confidence</span>
              <div className="text-xs text-muted-foreground">
                <span 
                  style={{ fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif' }}
                  role="img" 
                  aria-label={confidenceLevels.find(l => l.level === currentLevel)?.label}
                >
                  {confidenceLevels.find(l => l.level === currentLevel)?.emoji}
                </span> {confidenceLevels.find(l => l.level === currentLevel)?.label}
              </div>
            </div>
          </div>

          {/* Progress Section */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-100/80 text-blue-700 border-blue-200">
                <TrendingUp className="w-3 h-3 mr-1" />
                Lv. {currentLevel}
              </Badge>
            </div>
            
            <div className="flex-1">
              <Progress 
                value={currentProgress} 
                className="h-2 bg-white/60 dark:bg-muted/60"
              />
            </div>
            
            <span className="text-sm font-medium text-blue-700">
              {currentProgress}%
            </span>
          </div>

          {/* Action Button */}
          <Button
            onClick={() => setIsExpanded(true)}
            className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            size="sm"
          >
            Track Confidence
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="premium-card bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200/50 dark:border-blue-700/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-500" />
          How confident are you feeling?
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6 px-2 sm:px-4 pb-2 sm:pb-6">
        {/* Enhanced Character Interaction Area */}
        <div className="relative h-40 mb-6 flex items-center justify-center bg-gradient-to-br from-blue-100/50 via-cyan-100/40 to-purple-100/50 rounded-xl overflow-visible">
          {/* Magical transformation elements surrounding the butterfly */}
          <div className="absolute top-4 left-8 w-2 h-2 bg-purple-300 rounded-full opacity-50 animate-pulse" />
          <div className="absolute bottom-5 right-8 w-1.5 h-1.5 bg-pink-300 rounded-full opacity-40 animate-pulse" style={{ animationDelay: '1.2s' }} />
          <div className="absolute top-6 right-12 w-1 h-1 bg-blue-300 rounded-full opacity-60 animate-pulse" style={{ animationDelay: '2.1s' }} />
          <div className="absolute bottom-7 left-12 w-1 h-1 bg-violet-300 rounded-full opacity-50 animate-pulse" style={{ animationDelay: '0.7s' }} />
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-indigo-300 rounded-full opacity-40 animate-pulse" style={{ animationDelay: '1.8s' }} />
          
          {/* Centered beautiful butterfly representing confidence transformation */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <ButterflyCharacter 
              size="normal" 
              expression={currentLevel >= 5 ? 'radiant' : currentLevel >= 4 ? 'confident' : currentLevel >= 3 ? 'growing' : 'peaceful'} 
            />
          </div>
          
          {/* Magical confidence aura around butterfly */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-20 h-16 border border-purple-200/30 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-12 border border-pink-200/25 rounded-full animate-pulse" style={{ animationDelay: '1.3s' }} />
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-8 border border-blue-200/20 rounded-full animate-pulse" style={{ animationDelay: '2.1s' }} />
          </div>
        </div>

        {/* Encouraging Message */}
        <div className="bg-white/80 dark:bg-card/80 rounded-lg p-4 backdrop-blur-sm">
          <p className="text-sm text-muted-foreground leading-relaxed text-center">
            <span 
              style={{ fontFamily: 'Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif' }}
              role="img" 
              aria-label="butterfly"
            >
              🦋
            </span> {encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)]}
          </p>
        </div>

        {/* Current Level Display */}
        <div className="flex items-center justify-between p-4 bg-white/60 dark:bg-card/60 rounded-lg">
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
              <TrendingUp className="w-3 h-3 mr-1" />
              Level {currentLevel}
            </Badge>
            <span className="text-sm font-medium">Current Confidence</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Progress 
              value={currentProgress} 
              className="w-20 h-2 bg-white dark:bg-muted"
            />
            <span className="text-sm font-medium text-blue-700">
              {currentProgress}%
            </span>
          </div>
        </div>

        {/* Confidence Level Selection */}
        <div className="space-y-3">
          <label className="block font-medium text-sm">Rate your confidence today</label>
          
          <div className="grid grid-cols-2 gap-3">
            {confidenceLevels.map((level) => (
              <Button
                key={level.level}
                variant={selectedLevel === level.level ? "default" : "outline"}
                className={`h-16 flex flex-col gap-1 transition-all duration-200 ${
                  selectedLevel === level.level 
                    ? `bg-gradient-to-r ${level.color} border-2 ${level.textColor} shadow-md` 
                    : 'hover:scale-105'
                }`}
                onClick={() => setSelectedLevel(level.level)}
              >
                <span className="text-2xl">{level.emoji}</span>
                <span className="text-xs">{level.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Optional Note */}
        {selectedLevel && (
          <div className="space-y-3">
            <label className="block font-medium text-sm">What's contributing to this feeling? (optional)</label>
            <textarea
              placeholder="I feel this way because..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-border hover:border-gray-400 dark:hover:border-border-strong focus:border-ring focus:ring-ring/50 focus:ring-[3px] rounded-lg resize-none h-20 bg-white/80 dark:bg-card/80 backdrop-blur-sm transition-[color,box-shadow,border-color] outline-none"
              maxLength={200}
            />
            
            <Button 
              onClick={handleSaveConfidence}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            >
              <Star className="w-4 h-4 mr-2" />
              Save Confidence Level
            </Button>
          </div>
        )}

        {/* Enhanced Progress Insights */}
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
          <div className="text-center p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg">
            <div className="text-xl font-semibold text-blue-600">{totalEntries}</div>
            <div className="text-xs text-muted-foreground">Days tracked</div>
            <div className="w-full h-1 bg-blue-100 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min((totalEntries / 30) * 100, 100)}%` }}
              />
            </div>
          </div>
          <div className="text-center p-3 bg-green-50/50 dark:bg-green-950/20 rounded-lg">
            <div className={`text-xl font-semibold ${weeklyGrowth >= 0 ? 'text-green-600' : 'text-orange-600'}`}>
              {weeklyGrowth >= 0 ? '+' : ''}{weeklyGrowth}%
            </div>
            <div className="text-xs text-muted-foreground">Weekly trend</div>
            <div className="flex items-center justify-center mt-1">
              {weeklyGrowth >= 0 ? (
                <TrendingUp className="w-3 h-3 text-green-500" />
              ) : (
                <TrendingUp className="w-3 h-3 text-orange-500 transform rotate-180" />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ConfidenceTracker;