/**
 * Session management utilities for Focus Garden
 * Provides helper functions for safe session operations
 */

import { Session, AppState } from '../types';

/**
 * Validates if a session exists and is active in the current state
 */
export function validateActiveSession(state: AppState, sessionId: string): boolean {
  return state.sessions.some(session => 
    session.id === sessionId && 
    !session.end
  );
}

/**
 * Finds an active session for a specific task
 */
export function findActiveSessionForTask(state: AppState, taskId: string): Session | null {
  return state.sessions.find(session => 
    session.taskId === taskId && 
    !session.end
  ) || null;
}

/**
 * Checks if ending a session is safe (prevents duplicate endings)
 */
export function canEndSession(state: AppState, sessionId: string): boolean {
  const session = state.sessions.find(s => s.id === sessionId);
  return session ? !session.end : false;
}

/**
 * Gets session duration in minutes
 */
export function getSessionDuration(session: Session): number {
  const end = session.end || new Date();
  const start = new Date(session.start);
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
}

/**
 * Cleans up orphaned sessions (sessions without corresponding tasks)
 */
export function cleanupOrphanedSessions(state: AppState): Session[] {
  const taskIds = new Set(state.tasks.map(t => t.id));
  
  return state.sessions.filter(session => 
    taskIds.has(session.taskId)
  );
}

/**
 * Validates session data integrity
 */
export function validateSession(session: Session): boolean {
  if (!session.id || !session.taskId) return false;
  if (!(session.start instanceof Date) && typeof session.start !== 'string') return false;
  if (session.end && !(session.end instanceof Date) && typeof session.end !== 'string') return false;
  if (session.duration !== undefined && (typeof session.duration !== 'number' || session.duration < 0)) return false;
  
  return true;
}

/**
 * Safe session ending with validation
 */
export function safeEndSession(state: AppState, sessionId: string, duration: number): {
  canEnd: boolean;
  reason?: string;
  session?: Session;
} {
  // Find the session
  const session = state.sessions.find(s => s.id === sessionId);
  
  if (!session) {
    return {
      canEnd: false,
      reason: `Session ${sessionId} not found`
    };
  }
  
  if (session.end) {
    return {
      canEnd: false,
      reason: `Session ${sessionId} already ended at ${session.end}`,
      session
    };
  }
  
  if (duration < 0) {
    return {
      canEnd: false,
      reason: `Invalid duration: ${duration}`,
      session
    };
  }
  
  return {
    canEnd: true,
    session
  };
}

/**
 * Debug helper to log session state
 */
export function debugSessionState(state: AppState, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    const activeSessions = state.sessions.filter(s => !s.end);
    const completedSessions = state.sessions.filter(s => s.end);
    
    console.group(`Session Debug ${context ? `(${context})` : ''}`);
    console.log(`Active sessions: ${activeSessions.length}`);
    console.log(`Completed sessions: ${completedSessions.length}`);
    console.log(`Total sessions: ${state.sessions.length}`);
    
    if (activeSessions.length > 0) {
      console.log('Active sessions:', activeSessions.map(s => ({
        id: s.id,
        taskId: s.taskId,
        started: s.start,
        goal: s.goal
      })));
    }
    
    console.groupEnd();
  }
}

/**
 * Generates session summary for analytics
 */
export function getSessionSummary(sessions: Session[]) {
  const completed = sessions.filter(s => s.end);
  const active = sessions.filter(s => !s.end);
  
  const totalDuration = completed.reduce((sum, session) => {
    return sum + (session.duration || getSessionDuration(session));
  }, 0);
  
  const avgDuration = completed.length > 0 ? totalDuration / completed.length : 0;
  
  return {
    total: sessions.length,
    completed: completed.length,
    active: active.length,
    totalDurationMinutes: totalDuration,
    avgDurationMinutes: Math.round(avgDuration),
    longestSessionMinutes: Math.max(0, ...completed.map(s => s.duration || getSessionDuration(s))),
    shortestSessionMinutes: completed.length > 0 ? Math.min(...completed.map(s => s.duration || getSessionDuration(s))) : 0
  };
}