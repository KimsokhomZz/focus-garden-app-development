import React, { createContext, useContext, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';

interface AccessibilityContextType {
  announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
  manageFocus: (element: HTMLElement) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const { state } = useApp();

  const announceToScreenReader = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      if (document.body.contains(announcement)) {
        document.body.removeChild(announcement);
      }
    }, 1000);
  };

  const manageFocus = (element: HTMLElement) => {
    element.focus({ preventScroll: false });
    element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // Set up global keyboard event listeners for accessibility
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Global escape key handler
      if (event.key === 'Escape') {
        const activeModal = document.querySelector('[role="dialog"][data-state="open"]');
        const activePopover = document.querySelector('[data-state="open"][role="tooltip"]');
        const activeDropdown = document.querySelector('[data-state="open"][role="menu"]');
        
        if (activeModal) {
          const closeButton = activeModal.querySelector('[data-close-button]') as HTMLButtonElement;
          if (closeButton) closeButton.click();
        } else if (activePopover) {
          // Close popover
          (activePopover as HTMLElement).style.display = 'none';
        } else if (activeDropdown) {
          // Close dropdown
          (activeDropdown as HTMLElement).style.display = 'none';
        }
      }

      // Tab trapping for modals
      if (event.key === 'Tab') {
        const activeModal = document.querySelector('[role="dialog"][data-state="open"]');
        if (activeModal) {
          const focusableElements = activeModal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          ) as NodeListOf<HTMLElement>;
          
          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];
          
          if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }

      // Arrow key navigation for tab lists
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft' || event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        const activeTab = document.activeElement;
        if (activeTab && activeTab.getAttribute('role') === 'tab') {
          event.preventDefault();
          const tabList = activeTab.closest('[role="tablist"]');
          if (tabList) {
            const tabs = Array.from(tabList.querySelectorAll('[role="tab"]')) as HTMLElement[];
            const currentIndex = tabs.indexOf(activeTab as HTMLElement);
            
            let nextIndex;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (currentIndex + 1) % tabs.length;
            } else {
              nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
            }
            
            tabs[nextIndex].focus();
            tabs[nextIndex].click();
          }
        }
      }

      // Home and End key navigation for tab lists
      if (event.key === 'Home' || event.key === 'End') {
        const activeTab = document.activeElement;
        if (activeTab && activeTab.getAttribute('role') === 'tab') {
          event.preventDefault();
          const tabList = activeTab.closest('[role="tablist"]');
          if (tabList) {
            const tabs = Array.from(tabList.querySelectorAll('[role="tab"]')) as HTMLElement[];
            const targetTab = event.key === 'Home' ? tabs[0] : tabs[tabs.length - 1];
            targetTab.focus();
            targetTab.click();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Announce route changes
  useEffect(() => {
    announceToScreenReader('Page content updated');
  }, [state]);

  return (
    <AccessibilityContext.Provider value={{ announceToScreenReader, manageFocus }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}