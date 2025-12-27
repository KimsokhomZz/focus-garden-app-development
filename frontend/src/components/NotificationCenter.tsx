import React, { useState } from 'react';
import { Bell, CheckCircle, Star, Trophy, Zap, X, Settings, Clock, Sun, Flame } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { useApp } from '../contexts/AppContext';
import { Notification } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { state, dispatch } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'achievements'>('all');

  // Get notifications from app state
  const notifications = state.notifications || [];

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'task':
        return <CheckCircle className="w-5 h-5 text-accent" />;
      case 'level':
        return <Star className="w-5 h-5 text-primary" />;
      case 'achievement':
        return <Trophy className="w-5 h-5 text-yellow-600" />;
      case 'xp':
        return <Zap className="w-5 h-5 text-secondary" />;
      case 'streak':
        return <span className="text-base">🔥</span>;
      case 'plant':
        return <span className="text-base">🌱</span>;
      case 'timer':
        return <Clock className="w-5 h-5 text-primary" />;
      case 'day':
        return <Sun className="w-5 h-5 text-accent" />;
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNotificationBg = (type: string, read: boolean) => {
    const opacity = read ? '0.05' : '0.1';
    switch (type) {
      case 'task':
        return `rgba(143, 214, 148, ${opacity})`;
      case 'level':
        return `rgba(45, 216, 154, ${opacity})`;
      case 'achievement':
        return `rgba(245, 158, 11, ${opacity})`;
      case 'xp':
        return `rgba(140, 123, 255, ${opacity})`;
      case 'streak':
        return `rgba(239, 68, 68, ${opacity})`;
      case 'plant':
        return `rgba(34, 197, 94, ${opacity})`;
      case 'timer':
        return `rgba(45, 216, 154, ${opacity})`;
      case 'day':
        return `rgba(143, 214, 148, ${opacity})`;
      default:
        return `rgba(107, 114, 128, ${opacity})`;
    }
  };

  const formatTimestamp = (timestamp: Date | string | undefined | null) => {
    if (!timestamp) {
      return 'Unknown';
    }
    
    const now = new Date();
    const timestampDate = timestamp instanceof Date ? timestamp : new Date(timestamp);
    
    // Handle invalid dates
    if (isNaN(timestampDate.getTime())) {
      return 'Unknown';
    }
    
    const diff = now.getTime() - timestampDate.getTime();
    
    // Handle negative differences (future dates)
    if (diff < 0) {
      return 'Just now';
    }
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) {
      return 'Just now';
    } else if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  };

  const markAsRead = (id: string) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', notificationId: id });
  };

  const deleteNotification = (id: string) => {
    dispatch({ type: 'DELETE_NOTIFICATION', notificationId: id });
  };

  const filteredNotifications = notifications.filter(notification => {
    switch (filter) {
      case 'unread':
        return !notification.read;
      case 'achievements':
        return notification.type === 'achievement' || notification.type === 'level';
      default:
        return true;
    }
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="absolute 
                   right-4 top-4 w-96 max-h-[80vh] 
                   md:right-4 md:top-4 md:w-96 md:max-h-[80vh]
                   sm:right-3 sm:top-16 sm:w-80 sm:max-h-[75vh]
                   max-sm:right-3 max-sm:left-3 max-sm:top-20 max-sm:w-auto max-sm:max-h-[70vh]
                   max-w-[calc(100vw-24px)]
                   bg-card border border-border rounded-2xl shadow-2xl overflow-hidden
                   animate-in slide-in-from-top-4 duration-300 ease-out"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <CardHeader className="pb-4 px-4 md:px-6">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Bell className="w-4 h-4 text-primary" />
              </div>
              <span className="text-lg md:text-xl">Notifications</span>
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 px-2 text-xs">
                  {unreadCount}
                </Badge>
              )}
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-10 w-10 p-0 hover:bg-muted md:h-8 md:w-8 touch-manipulation"
            >
              <X className="w-5 h-5 md:w-4 md:h-4" />
            </Button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
            {['all', 'unread', 'achievements'].map((filterType) => (
              <Button
                key={filterType}
                variant={filter === filterType ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(filterType as any)}
                className="capitalize whitespace-nowrap min-h-[44px] md:min-h-[36px] px-4 md:px-3"
              >
                {filterType}
                {filterType === 'unread' && unreadCount > 0 && (
                  <Badge variant="secondary" className="ml-2 h-4 px-1 text-xs">
                    {unreadCount}
                  </Badge>
                )}
              </Button>
            ))}
          </div>
        </CardHeader>

        {/* Notifications List */}
        <CardContent className="p-0 max-h-96 md:max-h-96 sm:max-h-80 max-sm:max-h-64 overflow-y-auto overscroll-contain">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-6">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
                <Bell className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-center text-muted-foreground text-sm md:text-base">
                {filter === 'unread' ? 'No unread notifications' : 
                 filter === 'achievements' ? 'No achievements yet' : 
                 'No notifications'}
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`group relative p-4 md:p-4 sm:p-3 
                             hover:bg-muted/50 active:bg-muted/70 transition-colors 
                             cursor-pointer border-l-4 touch-manipulation
                             ${!notification.read ? 'border-l-primary bg-primary/5' : 'border-l-transparent'}`}
                  style={{ 
                    backgroundColor: getNotificationBg(notification.type, notification.read)
                  }}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm md:text-sm font-medium leading-tight ${
                            !notification.read ? 'text-foreground' : 'text-muted-foreground'
                          }`}>
                            {notification.title}
                          </h4>
                          <p className="text-sm md:text-xs text-muted-foreground mt-1.5 md:mt-1 leading-relaxed line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground/70 mt-2 md:mt-2">
                            {formatTimestamp(notification.timestamp)}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          className="opacity-60 md:opacity-0 md:group-hover:opacity-100 transition-opacity 
                                   h-8 w-8 md:h-6 md:w-6 p-0 flex-shrink-0 hover:bg-destructive/10"
                        >
                          <X className="w-4 h-4 md:w-3 md:h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  {!notification.read && (
                    <div className="absolute top-4 right-12 md:right-4 w-2.5 h-2.5 md:w-2 md:h-2 bg-primary rounded-full" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>

        {/* Footer */}
        <div className="p-4 md:p-4 sm:p-3 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between text-xs md:text-xs text-muted-foreground">
            <span className="text-sm md:text-xs">
              {filteredNotifications.length} notification{filteredNotifications.length !== 1 ? 's' : ''}
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 md:h-6 px-3 md:px-2 text-xs touch-manipulation"
              onClick={() => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })}
            >
              <Settings className="w-4 h-4 md:w-3 md:h-3 mr-1.5 md:mr-1" />
              <span className="hidden xs:inline">Mark All Read</span>
              <span className="xs:hidden sr-only">Mark All Read</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}