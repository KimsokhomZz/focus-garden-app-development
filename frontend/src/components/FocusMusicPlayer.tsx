import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Music, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Shuffle, 
  Repeat,
  CloudRain,
  Waves,
  Bird,
  Zap,
  Wind,
  Headphones,
  Settings,
  Heart,
  Leaf,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useApp } from '../contexts/AppContext';
import { getAudioSource } from '../utils/audioSources';

interface Track {
  id: string;
  title: string;
  artist: string;
  category: 'lofi' | 'nature' | 'ambient' | 'focus';
  duration: number;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  premium?: boolean;
  url: string; // Real audio file URL
}

interface FocusMusicPlayerProps {
  isActive: boolean;
  onToggle?: () => void;
  size?: 'compact' | 'full';
}

export function FocusMusicPlayer({ isActive, onToggle, size = 'full' }: FocusMusicPlayerProps) {
  const { state } = useApp();
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [currentCategory, setCurrentCategory] = useState<'lofi' | 'nature' | 'ambient' | 'focus'>('lofi');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  
  // Audio refs and state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousVolumeRef = useRef(70);
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved settings from localStorage
  useEffect(() => {
    const savedVolume = localStorage.getItem('focusMusicVolume');
    const savedMuted = localStorage.getItem('focusMusicMuted');
    const savedFavorites = localStorage.getItem('focusMusicFavorites');
    const savedCategory = localStorage.getItem('focusMusicCategory');

    if (savedVolume) {
      const vol = parseInt(savedVolume, 10);
      setVolume(vol);
      previousVolumeRef.current = vol;
    }
    if (savedMuted) {
      setIsMuted(savedMuted === 'true');
    }
    if (savedFavorites) {
      try {
        setFavorites(new Set(JSON.parse(savedFavorites)));
      } catch (e) {
        console.warn('Failed to load favorites from localStorage');
      }
    }
    if (savedCategory) {
      setCurrentCategory(savedCategory as any);
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('focusMusicVolume', volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('focusMusicMuted', isMuted.toString());
  }, [isMuted]);

  useEffect(() => {
    localStorage.setItem('focusMusicFavorites', JSON.stringify([...favorites]));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('focusMusicCategory', currentCategory);
  }, [currentCategory]);

  // Initialize audio sources on component mount
  const [audioSources, setAudioSources] = useState<Record<string, string>>({});

  useEffect(() => {
    // Generate audio sources for each track
    const sources = {
      'lofi-1': getAudioSource.lofi(),
      'lofi-2': getAudioSource.lofi(),
      'lofi-3': getAudioSource.lofi(),
      'lofi-4': getAudioSource.lofi(),
      'nature-1': getAudioSource.rain(),
      'nature-2': getAudioSource.ocean(),
      'nature-3': getAudioSource.stream(),
      'nature-4': getAudioSource.birds(),
      'nature-5': getAudioSource.wind(),
      'ambient-1': getAudioSource.ambient(),
      'ambient-2': getAudioSource.ambient(),
      'ambient-3': getAudioSource.ambient(),
      'focus-1': getAudioSource.focus(),
      'focus-2': getAudioSource.focus(),
    };
    setAudioSources(sources);

    // Cleanup function to revoke blob URLs
    return () => {
      Object.values(sources).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const tracks: Track[] = React.useMemo(() => [
    // Lo-Fi Tracks - Using generated audio
    {
      id: 'lofi-1',
      title: 'Chill Study Beat',
      artist: 'Lo-Fi Focus',
      category: 'lofi',
      duration: 60,
      icon: Music,
      description: 'Soft beats perfect for deep work',
      url: audioSources['lofi-1'] || '',
    },
    {
      id: 'lofi-2',
      title: 'Coffee Shop Vibes',
      artist: 'Study Flow',
      category: 'lofi',
      duration: 60,
      icon: Music,
      description: 'Cozy atmosphere with gentle melodies',
      url: audioSources['lofi-2'] || '',
    },
    {
      id: 'lofi-3',
      title: 'Midnight Study',
      artist: 'Focus Collective',
      category: 'lofi',
      duration: 60,
      icon: Music,
      description: 'Late night concentration companion',
      premium: true,
      url: audioSources['lofi-3'] || '',
    },
    {
      id: 'lofi-4',
      title: 'Peaceful Flow',
      artist: 'Calm Minds',
      category: 'lofi',
      duration: 60,
      icon: Music,
      description: 'Gentle melodies for sustained focus',
      url: audioSources['lofi-4'] || '',
    },

    // Nature Sounds - Using generated nature-like tones
    {
      id: 'nature-1',
      title: 'Forest Rain',
      artist: 'Nature Sounds',
      category: 'nature',
      duration: 30,
      icon: CloudRain,
      description: 'Gentle rain falling in a peaceful forest',
      url: audioSources['nature-1'] || '',
    },
    {
      id: 'nature-2',
      title: 'Ocean Waves',
      artist: 'Natural Ambience',
      category: 'nature',
      duration: 30,
      icon: Waves,
      description: 'Rhythmic waves washing ashore',
      url: audioSources['nature-2'] || '',
    },
    {
      id: 'nature-3',
      title: 'Mountain Stream',
      artist: 'Pure Nature',
      category: 'nature',
      duration: 30,
      icon: Waves,
      description: 'Crystal clear water flowing over rocks',
      url: audioSources['nature-3'] || '',
    },
    {
      id: 'nature-4',
      title: 'Birds at Dawn',
      artist: 'Morning Sounds',
      category: 'nature',
      duration: 30,
      icon: Bird,
      description: 'Peaceful bird songs at sunrise',
      premium: true,
      url: audioSources['nature-4'] || '',
    },
    {
      id: 'nature-5',
      title: 'Gentle Breeze',
      artist: 'Forest Vibes',
      category: 'nature',
      duration: 30,
      icon: Wind,
      description: 'Gentle breeze through leaves',
      url: audioSources['nature-5'] || '',
    },

    // Ambient Tracks
    {
      id: 'ambient-1',
      title: 'Deep Space',
      artist: 'Cosmic Sounds',
      category: 'ambient',
      duration: 120,
      icon: Zap,
      description: 'Ethereal tones for deep concentration',
      url: audioSources['ambient-1'] || '',
    },
    {
      id: 'ambient-2',
      title: 'Meditation Bell',
      artist: 'Zen Master',
      category: 'ambient',
      duration: 120,
      icon: Leaf,
      description: 'Tibetan singing bowls and soft drones',
      premium: true,
      url: audioSources['ambient-2'] || '',
    },
    {
      id: 'ambient-3',
      title: 'White Noise',
      artist: 'Focus Enhancer',
      category: 'ambient',
      duration: 120,
      icon: Zap,
      description: 'Pure white noise for blocking distractions',
      url: audioSources['ambient-3'] || '',
    },

    // Focus Specific
    {
      id: 'focus-1',
      title: 'Pomodoro Flow',
      artist: 'Productivity Pro',
      category: 'focus',
      duration: 300, // 5 minutes for demo
      icon: Headphones,
      description: 'Designed specifically for focus sessions',
      url: audioSources['focus-1'] || '',
    },
    {
      id: 'focus-2',
      title: 'Deep Work Mode',
      artist: 'Concentration Zone',
      category: 'focus',
      duration: 300, // 5 minutes for demo
      icon: Headphones,
      description: 'Extended focus music for long work sessions',
      premium: true,
      url: audioSources['focus-2'] || '',
    },
  ], [audioSources]);

  const currentCategoryTracks = tracks.filter(track => track.category === currentCategory);

  const handlePlay = useCallback(() => {
    if (!currentTrack && currentCategoryTracks.length > 0) {
      // Auto-select first available track
      const firstAvailable = currentCategoryTracks.find(track => 
        !track.premium || state.user?.isPremium
      );
      if (firstAvailable) {
        setCurrentTrack(firstAvailable);
        setIsPlaying(true);
        setError(null);
      }
      return;
    }
    if (currentTrack && !error && audioSources[currentTrack.id]) {
      setIsPlaying(true);
    }
  }, [currentTrack, currentCategoryTracks, error, audioSources, state.user?.isPremium]);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    if (!currentTrack || currentCategoryTracks.length === 0) return;
    
    const currentIndex = currentCategoryTracks.findIndex(t => t.id === currentTrack.id);
    let nextIndex;
    
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * currentCategoryTracks.length);
    } else {
      nextIndex = repeatMode === 'all' 
        ? (currentIndex + 1) % currentCategoryTracks.length
        : currentIndex + 1 < currentCategoryTracks.length 
          ? currentIndex + 1 
          : 0;
    }
    
    const nextTrack = currentCategoryTracks[nextIndex];
    setCurrentTrack(nextTrack);
    setCurrentTime(0);
    setError(null);
  }, [currentTrack, currentCategoryTracks, isShuffled, repeatMode]);

  const handlePrevious = useCallback(() => {
    if (!currentTrack || currentCategoryTracks.length === 0) return;
    
    // If we're more than 3 seconds into the track, restart it
    if (currentTime > 3) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
      }
      setCurrentTime(0);
      return;
    }
    
    const currentIndex = currentCategoryTracks.findIndex(t => t.id === currentTrack.id);
    const previousIndex = currentIndex === 0 ? currentCategoryTracks.length - 1 : currentIndex - 1;
    
    const previousTrack = currentCategoryTracks[previousIndex];
    setCurrentTrack(previousTrack);
    setCurrentTime(0);
    setError(null);
  }, [currentTrack, currentCategoryTracks, currentTime]);

  const handleTrackSelect = useCallback((track: Track) => {
    // Don't play premium tracks for non-premium users
    if (track.premium && !state.user?.isPremium) {
      return;
    }
    
    // Don't switch if the same track is already selected
    if (currentTrack?.id === track.id) {
      return;
    }
    
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(true);
    setError(null);
  }, [state.user?.isPremium, currentTrack?.id]);

  const handleVolumeChange = useCallback((value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    if (newVolume > 0) {
      setIsMuted(false);
    }
    previousVolumeRef.current = newVolume;
  }, []);

  const toggleMute = useCallback(() => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(previousVolumeRef.current);
    } else {
      previousVolumeRef.current = volume;
      setIsMuted(true);
      setVolume(0);
    }
  }, [isMuted, volume]);

  const toggleFavorite = useCallback((trackId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(trackId)) {
      newFavorites.delete(trackId);
    } else {
      newFavorites.add(trackId);
    }
    setFavorites(newFavorites);
  }, [favorites]);

  // Fade out audio when pausing
  const fadeOut = useCallback(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    const fadeSpeed = 0.05;
    
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }
    
    fadeIntervalRef.current = setInterval(() => {
      if (audio.volume > 0.01) {
        audio.volume -= fadeSpeed;
      } else {
        audio.volume = 0;
        audio.pause();
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
        }
      }
    }, 50);
  }, []);

  // Fade in audio when playing
  const fadeIn = useCallback(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    const targetVolume = isMuted ? 0 : volume / 100;
    const fadeSpeed = 0.02;
    
    audio.volume = 0;
    const playPromise = audio.play();
    
    if (playPromise !== undefined) {
      playPromise.then(() => {
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
        }
        
        fadeIntervalRef.current = setInterval(() => {
          if (audio.volume < targetVolume - fadeSpeed) {
            audio.volume += fadeSpeed;
          } else {
            audio.volume = targetVolume;
            if (fadeIntervalRef.current) {
              clearInterval(fadeIntervalRef.current);
            }
          }
        }, 50);
      }).catch(error => {
        console.error('Audio fade-in error:', error);
        setError('Failed to play audio');
        setIsPlaying(false);
      });
    }
  }, [volume, isMuted]);

  // Keyboard shortcuts - moved after all useCallback definitions
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Only handle if the music player is visible and not in an input field
      if (!isActive || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          if (currentTrack) {
            if (isPlaying) {
              handlePause();
            } else {
              handlePlay();
            }
          }
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          handlePrevious();
          break;
        case 'KeyM':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            toggleMute();
          }
          break;
        case 'ArrowUp':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const newVolume = Math.min(100, volume + 10);
            setVolume(newVolume);
            setIsMuted(false);
          }
          break;
        case 'ArrowDown':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const newVolume = Math.max(0, volume - 10);
            setVolume(newVolume);
          }
          break;
      }
    };

    if (size === 'full') {
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [isActive, currentTrack, isPlaying, volume, size, handlePlay, handlePause, handleNext, handlePrevious, toggleMute]);

  // Initialize audio element
  useEffect(() => {
    if (currentTrack && audioSources[currentTrack.id]) {
      const audio = new Audio(audioSources[currentTrack.id]);
      audioRef.current = audio;

      // Set initial volume
      audio.volume = isMuted ? 0 : volume / 100;

      // Audio event listeners
      const handleLoadStart = () => {
        setIsLoading(true);
        setError(null);
      };

      const handleCanPlay = () => {
        setIsLoading(false);
        setDuration(audio.duration || currentTrack.duration);
      };

      const handleTimeUpdate = () => {
        setCurrentTime(audio.currentTime);
      };

      const handleEnded = () => {
        if (repeatMode === 'one') {
          audio.currentTime = 0;
          audio.play();
        } else {
          handleNext();
        }
      };

      const handleError = () => {
        setIsLoading(false);
        setError('Failed to load audio');
        console.error('Audio loading error:', audio.error);
      };

      const handleLoadedData = () => {
        setIsLoading(false);
        setDuration(audio.duration || currentTrack.duration);
      };

      // Add event listeners
      audio.addEventListener('loadstart', handleLoadStart);
      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', handleEnded);
      audio.addEventListener('error', handleError);
      audio.addEventListener('loadeddata', handleLoadedData);

      // Cleanup function
      return () => {
        audio.removeEventListener('loadstart', handleLoadStart);
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', handleEnded);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('loadeddata', handleLoadedData);
        audio.pause();
        audio.src = '';
      };
    }
  }, [currentTrack, repeatMode, audioSources]);

  // Update audio volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume / 100;
    }
  }, [volume, isMuted]);

  // Handle play state changes with fade effects
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        fadeIn();
      } else {
        fadeOut();
      }
    }
  }, [isPlaying, fadeIn, fadeOut]);

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = useCallback((value: number[]) => {
    const newTime = (value[0] / 100) * duration;
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
    setCurrentTime(newTime);
  }, [duration]);

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  const categoryColors = {
    lofi: 'text-purple-500 bg-purple-50 border-purple-200',
    nature: 'text-green-500 bg-green-50 border-green-200',
    ambient: 'text-blue-500 bg-blue-50 border-blue-200',
    focus: 'text-primary bg-primary/10 border-primary/20',
  };

  const darkCategoryColors = {
    lofi: 'dark:text-purple-400 dark:bg-purple-950/50 dark:border-purple-800/30',
    nature: 'dark:text-green-400 dark:bg-green-950/50 dark:border-green-800/30',
    ambient: 'dark:text-blue-400 dark:bg-blue-950/50 dark:border-blue-800/30',
    focus: 'dark:text-primary dark:bg-primary/10 dark:border-primary/20',
  };

  if (size === 'compact') {
    return (
      <Card className="premium-card border-primary/20 backdrop-blur-md music-player-compact music-player-enter">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <Button
              size="sm"
              variant={isPlaying ? "default" : "outline"}
              onClick={isPlaying ? handlePause : handlePlay}
              disabled={isLoading || !!error || Object.keys(audioSources).length === 0}
              className={`touch-feedback shrink-0 music-control-button ${isPlaying ? 'playing' : ''}`}
            >
              {isLoading || Object.keys(audioSources).length === 0 ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : error ? (
                <AlertCircle className="w-4 h-4 text-destructive" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </Button>

            {/* Equalizer visualization when playing */}
            {isPlaying && currentTrack && (
              <div className="music-equalizer shrink-0">
                <div className="music-equalizer-bar"></div>
                <div className="music-equalizer-bar"></div>
                <div className="music-equalizer-bar"></div>
                <div className="music-equalizer-bar"></div>
                <div className="music-equalizer-bar"></div>
              </div>
            )}
            
            <div className="flex-1 min-w-0">
              {currentTrack ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm truncate">{currentTrack.title}</p>
                    {isPlaying && <div className="music-now-playing" />}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden music-progress cursor-pointer">
                      <Slider
                        value={[progressPercentage]}
                        onValueChange={handleSeek}
                        max={100}
                        step={0.1}
                        className="w-full h-1.5"
                        disabled={!duration || isLoading}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(currentTime)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    {Object.keys(audioSources).length === 0 ? 'Loading audio...' : 'No track selected'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {Object.keys(audioSources).length === 0 ? 'Please wait' : 'Choose a track to start playing'}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="ghost"
                onClick={toggleMute}
                className="w-8 h-8 music-control-button"
                disabled={Object.keys(audioSources).length === 0}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </Button>
              {onToggle && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onToggle}
                  className="w-8 h-8 music-control-button"
                >
                  <Settings className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="premium-card border-primary/30 backdrop-blur-md music-player-enter" role="region" aria-label="Focus Music Player">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/20 text-primary">
            <Music className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-xl">Focus Music</span>
          {state.user?.isPremium && (
            <Badge variant="secondary" className="ml-auto music-premium-badge" aria-label="Premium user">
              Premium
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Loading State */}
        {Object.keys(audioSources).length === 0 && (
          <div className="flex items-center justify-center p-8 text-muted-foreground">
            <Loader2 className="w-6 h-6 animate-spin mr-3" />
            <span>Loading audio tracks...</span>
          </div>
        )}

        {/* Now Playing */}
        {currentTrack && Object.keys(audioSources).length > 0 && (
          <div 
            className="space-y-4 p-4 bg-card/50 border border-border/50 rounded-xl backdrop-blur-sm music-card-hover"
            role="status"
            aria-live="polite"
            aria-label={`Now playing: ${currentTrack.title} by ${currentTrack.artist}`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl ${categoryColors[currentTrack.category]} ${darkCategoryColors[currentTrack.category]} border transition-all duration-300 music-category-icon ${isPlaying ? 'active' : ''}`}>
                <currentTrack.icon className="w-6 h-6" aria-hidden="true" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-lg leading-tight">{currentTrack.title}</h4>
                  {isPlaying && (
                    <div className="music-equalizer">
                      <div className="music-equalizer-bar"></div>
                      <div className="music-equalizer-bar"></div>
                      <div className="music-equalizer-bar"></div>
                    </div>
                  )}
                </div>
                <p className="text-muted-foreground text-sm">{currentTrack.artist}</p>
                <p className="text-xs text-muted-foreground mt-1">{currentTrack.description}</p>
              </div>
              
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleFavorite(currentTrack.id)}
                className={`touch-feedback music-favorite ${favorites.has(currentTrack.id) ? 'text-red-500 liked' : 'text-muted-foreground'}`}
              >
                <Heart className={`w-4 h-4 ${favorites.has(currentTrack.id) ? 'fill-current' : ''}`} />
              </Button>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration || currentTrack.duration)}</span>
              </div>
              <div className="w-full">
                <Slider
                  value={[progressPercentage]}
                  onValueChange={handleSeek}
                  max={100}
                  step={0.1}
                  className="w-full music-progress"
                  disabled={!duration || isLoading}
                />
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center justify-center gap-4" role="group" aria-label="Playback controls">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsShuffled(!isShuffled)}
                className={`touch-feedback music-control-button ${isShuffled ? 'text-primary' : 'text-muted-foreground'}`}
                aria-label={`Shuffle ${isShuffled ? 'enabled' : 'disabled'}`}
                aria-pressed={isShuffled}
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
              </Button>
              
              <Button
                size="sm"
                variant="outline"
                onClick={handlePrevious}
                className="touch-feedback music-control-button"
                aria-label="Previous track"
                disabled={!currentTrack}
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </Button>
              
              <Button
                size="lg"
                onClick={isPlaying ? handlePause : handlePlay}
                disabled={isLoading || !!error || !currentTrack}
                className={`touch-feedback music-control-button shadow-md hover:shadow-lg w-12 h-12 ${isPlaying ? 'playing' : ''}`}
                aria-label={isLoading ? 'Loading audio' : error ? 'Audio error' : isPlaying ? 'Pause' : 'Play'}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : error ? (
                  <AlertCircle className="w-5 h-5 text-destructive" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5" aria-hidden="true" />
                )}
              </Button>
              
              <Button
                size="sm"
                variant="outline"
                onClick={handleNext}
                className="touch-feedback music-control-button"
                aria-label="Next track"
                disabled={!currentTrack}
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </Button>
              
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setRepeatMode(prev => 
                  prev === 'none' ? 'all' : prev === 'all' ? 'one' : 'none'
                )}
                className={`touch-feedback music-control-button ${repeatMode !== 'none' ? 'text-primary' : 'text-muted-foreground'}`}
                aria-label={`Repeat ${repeatMode === 'none' ? 'off' : repeatMode === 'all' ? 'all tracks' : 'current track'}`}
                aria-pressed={repeatMode !== 'none'}
              >
                <Repeat className="w-4 h-4" aria-hidden="true" />
                {repeatMode === 'one' && <span className="text-xs ml-1" aria-hidden="true">1</span>}
              </Button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-3">
              <Button
                size="sm"
                variant="ghost"
                onClick={toggleMute}
                className="w-8 h-8 music-control-button"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </Button>
              <div className="flex-1">
                <Slider
                  value={[volume]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  step={1}
                  className="w-full music-volume-slider"
                  aria-label="Volume"
                />
              </div>
              <span className="text-xs text-muted-foreground w-8 text-right">
                {volume}%
              </span>
            </div>
          </div>
        )}

        {/* Track Categories - Only show if audio sources are loaded */}
        {Object.keys(audioSources).length > 0 && (
          <Tabs value={currentCategory} onValueChange={(value) => setCurrentCategory(value as any)}>
            <TabsList className="grid w-full grid-cols-4 bg-muted/30 border border-border/50">
              <TabsTrigger value="lofi" className="touch-feedback">
                <Music className="w-4 h-4 mr-2" />
                Lo-Fi
              </TabsTrigger>
              <TabsTrigger value="nature" className="touch-feedback">
                <CloudRain className="w-4 h-4 mr-2" />
                Nature
              </TabsTrigger>
              <TabsTrigger value="ambient" className="touch-feedback">
                <Zap className="w-4 h-4 mr-2" />
                Ambient
              </TabsTrigger>
              <TabsTrigger value="focus" className="touch-feedback">
                <Headphones className="w-4 h-4 mr-2" />
                Focus
              </TabsTrigger>
            </TabsList>

            {/* Track List */}
            <TabsContent value={currentCategory} className="space-y-3 stagger-container">
              {currentCategoryTracks.map((track, index) => (
                <div
                  key={track.id}
                  className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer music-card-hover music-track-ripple touch-feedback stagger-item ${
                    currentTrack?.id === track.id
                      ? 'border-primary bg-primary/5 shadow-md music-now-playing'
                      : 'border-border hover:border-primary/30 hover:bg-accent/30'
                  } ${track.premium && !state.user?.isPremium ? 'opacity-60 cursor-not-allowed' : ''}`}
                  onClick={() => handleTrackSelect(track)}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${categoryColors[track.category]} ${darkCategoryColors[track.category]} border flex-shrink-0`}>
                      <track.icon className="w-4 h-4" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h5 className="font-medium text-sm truncate">{track.title}</h5>
                        {track.premium && !state.user?.isPremium && (
                          <Badge variant="outline" className="text-xs py-0">Premium</Badge>
                        )}
                        {currentTrack?.id === track.id && isPlaying && (
                          <div className="music-equalizer ml-2">
                            <div className="music-equalizer-bar"></div>
                            <div className="music-equalizer-bar"></div>
                            <div className="music-equalizer-bar"></div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{track.artist}</p>
                      <p className="text-xs text-muted-foreground opacity-75">{track.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(track.id);
                        }}
                        className={`w-8 h-8 touch-feedback music-favorite ${favorites.has(track.id) ? 'text-red-500 liked' : 'text-muted-foreground'}`}
                      >
                        <Heart className={`w-3 h-3 ${favorites.has(track.id) ? 'fill-current' : ''}`} />
                      </Button>
                      <span className="text-xs text-muted-foreground">
                        {formatTime(track.duration)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        )}

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-xl">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <div className="flex-1">
                <h4 className="font-medium text-destructive">Audio Error</h4>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  setError(null);
                  if (currentTrack) {
                    handleTrackSelect(currentTrack);
                  }
                }}
                className="touch-feedback"
              >
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Upgrade Prompt for Non-Premium Users */}
        {!state.user?.isPremium && Object.keys(audioSources).length > 0 && (
          <div className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/20 text-primary">
                <Music className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">Unlock Premium Music</h4>
                <p className="text-sm text-muted-foreground">
                  Get access to extended tracks and exclusive focus playlists
                </p>
              </div>
              <Button size="sm" className="touch-feedback">
                Upgrade
              </Button>
            </div>
          </div>
        )}

        {/* Keyboard Shortcuts Help */}
        {size === 'full' && Object.keys(audioSources).length > 0 && (
          <div className="text-xs text-muted-foreground p-3 bg-card/50 rounded-lg border border-border/50">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Headphones className="w-3 h-3" />
              <span className="font-medium">Keyboard Shortcuts</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>⎵ Space - Play/Pause</div>
              <div>→ - Next Track</div>
              <div>← - Previous Track</div>
              <div>⌘/Ctrl + M - Mute</div>
              <div>⌘/Ctrl + ↑ - Volume Up</div>
              <div>⌘/Ctrl + ↓ - Volume Down</div>
            </div>
          </div>
        )}

        {/* Audio Information */}
        <div className="text-xs text-muted-foreground text-center space-y-1 p-3 bg-muted/30 rounded-lg border border-border/50">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Music className="w-3 h-3" />
            <span className="font-medium">Demo Audio Player</span>
          </div>
          <p>Audio tracks are generated using Web Audio API for demonstration</p>
          <p>For production: Replace with licensed music, Spotify API, or royalty-free libraries</p>
          <div className="flex items-center justify-center gap-4 mt-2 pt-2 border-t border-border/30">
            <span className="text-xs">🎵 {tracks.length} tracks</span>
            <span className="text-xs">💖 {favorites.size} favorites</span>
            <span className="text-xs">🔊 {isMuted ? 'Muted' : `${volume}%`}</span>
            {currentTrack && (
              <span className="text-xs">🎶 {formatTime(currentTime)} / {formatTime(duration || currentTrack.duration)}</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}