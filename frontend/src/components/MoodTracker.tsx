import React, { useState } from 'react';
import { Heart, Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { useApp } from '../contexts/AppContext';
import { generateId } from '../utils/localStorage';
import { Mood } from '../types';

const moodEmojis = [
  { emoji: '😊', label: 'Happy', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-400', value: 5 },
  { emoji: '😌', label: 'Calm', color: 'bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-400', value: 4 },
  { emoji: '🤔', label: 'Thoughtful', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400', value: 3 },
  { emoji: '🎯', label: 'Focused', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/20 dark:text-indigo-400', value: 4 },
  { emoji: '🌱', label: 'Growing', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400', value: 4 },
  { emoji: '🔥', label: 'Motivated', color: 'bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-400', value: 5 },
  { emoji: '😤', label: 'Frustrated', color: 'bg-orange-100 text-orange-800 dark:bg-orange-950/20 dark:text-orange-400', value: 2 },
  { emoji: '😴', label: 'Tired', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/20 dark:text-purple-400', value: 2 },
  { emoji: '😰', label: 'Anxious', color: 'bg-gray-100 text-gray-800 dark:bg-gray-950/20 dark:text-gray-400', value: 2 },
  { emoji: '🤗', label: 'Content', color: 'bg-pink-100 text-pink-800 dark:bg-pink-950/20 dark:text-pink-400', value: 4 },
  { emoji: '😢', label: 'Sad', color: 'bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-400', value: 1 },
  { emoji: '✨', label: 'Inspired', color: 'bg-purple-100 text-purple-800 dark:bg-purple-950/20 dark:text-purple-400', value: 5 },
];

interface MoodTrackerProps {
  compact?: boolean;
}

function MoodTracker({ compact = false }: MoodTrackerProps) {
  const { state, dispatch } = useApp();
  const [selectedEmoji, setSelectedEmoji] = useState('');
  const [moodWord, setMoodWord] = useState('');
  const [isExpanded, setIsExpanded] = useState(!compact);

  const handleSaveMood = () => {
    if (!selectedEmoji || !moodWord.trim() || !state.currentDay) return;

    const mood: Mood = {
      id: generateId('mood'),
      dayId: state.currentDay.id,
      emoji: selectedEmoji,
      word: moodWord.trim(),
      time: new Date(),
    };

    dispatch({ type: 'SET_MOOD', mood });
    dispatch({ type: 'ADD_XP', amount: 10 });

    // Reset form
    setSelectedEmoji('');
    setMoodWord('');
    
    if (compact) {
      setIsExpanded(false);
    }
  };

  const currentMood = state.mood;

  if (compact && currentMood && !isExpanded) {
    return (
      <Card className="premium-card bg-accent/20 dark:bg-accent/10 border-accent/30 dark:border-accent/40">
        <CardContent className="p-2 sm:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{currentMood.emoji}</span>
              <div>
                <p className="font-medium text-sm">Today's mood</p>
                <p className="text-xs text-muted-foreground capitalize">{currentMood.word}</p>
                <p className="text-xs text-muted-foreground">
                  {(currentMood.time instanceof Date ? currentMood.time : new Date(currentMood.time)).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsExpanded(true)}
            >
              Update
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact && currentMood && isExpanded) {
    // Show update form in compact mode
    return (
      <Card className="premium-card border-2 border-accent/30 dark:border-accent/40">
        <CardContent className="p-2 sm:p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Update your mood</h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsExpanded(false)}
            >
              Cancel
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {moodEmojis.map((mood) => (
              <Button
                key={mood.emoji}
                variant={selectedEmoji === mood.emoji ? "default" : "outline"}
                className="h-12 text-lg"
                onClick={() => setSelectedEmoji(mood.emoji)}
              >
                {mood.emoji}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="One word..."
              value={moodWord}
              onChange={(e) => setMoodWord(e.target.value)}
              maxLength={20}
            />
            <Button 
              onClick={handleSaveMood}
              disabled={!selectedEmoji || !moodWord.trim()}
              size="sm"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={compact ? "premium-card border-2 border-accent/30 dark:border-accent/40" : "premium-card"}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-pink-500" />
          How are you feeling?
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentMood ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-accent/20 dark:bg-accent/10 rounded-lg">
              <span className="text-3xl">{currentMood.emoji}</span>
              <div>
                <p className="font-medium">You're feeling {currentMood.word}</p>
                <p className="text-sm text-muted-foreground">
                  Logged at {(currentMood.time instanceof Date ? currentMood.time : new Date(currentMood.time)).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setIsExpanded(true)}
              className="w-full"
            >
              Update Mood
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Take a moment to check in with yourself
            </p>
            
            <div className="grid grid-cols-4 gap-3">
              {moodEmojis.map((mood) => (
                <Button
                  key={mood.emoji}
                  variant={selectedEmoji === mood.emoji ? "default" : "outline"}
                  className="h-16 flex flex-col gap-1"
                  onClick={() => setSelectedEmoji(mood.emoji)}
                >
                  <span className="text-2xl">{mood.emoji}</span>
                  <span className="text-xs">{mood.label}</span>
                </Button>
              ))}
            </div>

            {selectedEmoji && (
              <div className="space-y-3">
                <Input
                  placeholder="Describe your mood in one word..."
                  value={moodWord}
                  onChange={(e) => setMoodWord(e.target.value)}
                  maxLength={20}
                />
                <Button 
                  onClick={handleSaveMood}
                  disabled={!moodWord.trim()}
                  className="w-full"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Save Mood
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default MoodTracker;