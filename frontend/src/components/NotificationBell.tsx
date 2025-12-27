import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from './ui/button';
import { NotificationCenter } from './NotificationCenter';

interface NotificationBellProps {
  className?: string;
  hasUnread?: boolean;
}

export function NotificationBell({ className = '', hasUnread = false }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={`relative 
                   bg-gradient-to-br from-primary/10 to-secondary/8 
                   hover:from-primary/18 hover:to-secondary/15 
                   hover:scale-105 hover:shadow-lg hover:shadow-primary/20 
                   border border-primary/20 hover:border-primary/30
                   backdrop-blur-sm
                   dark:from-primary/12 dark:to-secondary/8 
                   dark:hover:from-primary/20 dark:hover:to-secondary/15
                   dark:border-primary/25 dark:hover:border-primary/35
                   dark:backdrop-blur-md dark:shadow-lg dark:shadow-black/20
                   transition-all duration-300 ease-out p-2 ${className}`}
        onClick={() => setIsOpen(true)}
        aria-label={`Notifications${hasUnread ? ' - New notifications available' : ''}`}
      >
        <div className="relative">
          {/* Bigger bell icon with default color */}
          <Bell className="w-7 h-7 text-primary transition-colors duration-300 hover:text-primary/80" />
          {hasUnread && (
            <>
              {/* Smaller pulsing ring for unread notifications */}
              <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-destructive animate-ping" />
              {/* Smaller solid red dot */}
              <div className="absolute top-0 right-0 w-2.5 h-2.5 rounded-full bg-destructive" />
            </>
          )}
        </div>
      </Button>

      <NotificationCenter 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
      />
    </>
  );
}