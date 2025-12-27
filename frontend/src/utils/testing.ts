/**
 * Testing utilities for Focus Garden
 * Provides tools for testing data integrity, performance, and functionality
 */

import { AppState, Task, User } from '../types';
import { validateAndRepairAppState } from './dataIntegrity';
import { performanceMonitor } from './performance';

export interface TestResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
  performance?: {
    avgRenderTime: number;
    memoryUsage?: number;
  };
}

/**
 * Comprehensive app state testing
 */
export class AppTester {
  private testResults: Map<string, TestResult> = new Map();

  runAllTests(state: AppState): Record<string, TestResult> {
    console.group('🧪 Running Focus Garden Tests');
    
    const tests = [
      () => this.testDataIntegrity(state),
      () => this.testTaskOperations(state),
      () => this.testUserState(state),
      () => this.testSettings(state),
      () => this.testNotifications(state),
      () => this.testPerformance(),
    ];

    tests.forEach(test => {
      try {
        test();
      } catch (error) {
        console.error('Test execution error:', error);
      }
    });

    console.groupEnd();
    return Object.fromEntries(this.testResults);
  }

  private testDataIntegrity(state: AppState): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      // Test data validation
      const validation = validateAndRepairAppState(state);
      
      if (!validation.isValid) {
        result.passed = false;
        result.errors.push('State validation failed');
      }
      
      result.errors.push(...validation.errors);
      result.warnings.push(...validation.warnings);
      
      // Test required arrays
      const requiredArrays = ['tasks', 'sessions', 'notes', 'plants', 'achievements', 'moodHistory', 'notifications'];
      for (const arrayName of requiredArrays) {
        if (!Array.isArray((state as any)[arrayName])) {
          result.passed = false;
          result.errors.push(`${arrayName} is not an array`);
        }
      }
      
      // Test settings structure
      if (!state.settings) {
        result.passed = false;
        result.errors.push('Settings object missing');
      } else {
        const requiredSettings = ['pomodoroMinutes', 'darkMode', 'soundEnabled'];
        for (const setting of requiredSettings) {
          if (!(setting in state.settings)) {
            result.warnings.push(`Missing setting: ${setting}`);
          }
        }
      }
      
      // Test user data consistency
      if (state.user) {
        if (typeof state.user.xp !== 'number' || state.user.xp < 0) {
          result.passed = false;
          result.errors.push('Invalid user XP');
        }
        
        if (typeof state.user.level !== 'number' || state.user.level < 1) {
          result.passed = false;
          result.errors.push('Invalid user level');
        }
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`Data integrity test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('Data Integrity', result);
  }

  private testTaskOperations(state: AppState): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      const tasks = state.tasks || [];
      
      // Test task ID uniqueness
      const taskIds = tasks.map(t => t.id);
      const uniqueIds = new Set(taskIds);
      if (taskIds.length !== uniqueIds.size) {
        result.passed = false;
        result.errors.push('Duplicate task IDs found');
      }
      
      // Test task structure
      for (const task of tasks) {
        if (!task.id || typeof task.id !== 'string') {
          result.passed = false;
          result.errors.push('Invalid task ID');
          break;
        }
        
        if (!task.title || typeof task.title !== 'string') {
          result.passed = false;
          result.errors.push('Invalid task title');
          break;
        }
        
        if (typeof task.done !== 'boolean') {
          result.passed = false;
          result.errors.push('Invalid task done status');
          break;
        }
        
        if (task.done && !task.completedAt) {
          result.warnings.push('Completed task missing completion timestamp');
        }
      }
      
      // Test task-session relationship
      const sessions = state.sessions || [];
      const taskIdSet = new Set(taskIds);
      
      for (const session of sessions) {
        if (!taskIdSet.has(session.taskId)) {
          result.warnings.push('Orphaned session found');
        }
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`Task operations test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('Task Operations', result);
  }

  private testUserState(state: AppState): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      const user = state.user;
      
      if (!user) {
        result.warnings.push('No user found (guest mode)');
      } else {
        // Test user properties
        if (!user.id) {
          result.passed = false;
          result.errors.push('User missing ID');
        }
        
        if (typeof user.isGuest !== 'boolean') {
          result.passed = false;
          result.errors.push('Invalid user guest status');
        }
        
        if (!(user.createdAt instanceof Date)) {
          result.passed = false;
          result.errors.push('Invalid user creation date');
        }
        
        // Test XP and level consistency
        const expectedLevel = Math.floor(user.xp / 100) + 1;
        if (user.level !== expectedLevel) {
          result.warnings.push(`Level inconsistency: expected ${expectedLevel}, got ${user.level}`);
        }
        
        // Test streak bounds
        if (user.streak < 0) {
          result.passed = false;
          result.errors.push('Negative streak value');
        }
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`User state test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('User State', result);
  }

  private testSettings(state: AppState): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      const settings = state.settings;
      
      if (!settings) {
        result.passed = false;
        result.errors.push('Settings missing');
        this.testResults.set('Settings', result);
        return;
      }
      
      // Test timer settings
      if (settings.pomodoroMinutes < 1 || settings.pomodoroMinutes > 120) {
        result.warnings.push('Pomodoro minutes out of reasonable range');
      }
      
      if (settings.shortBreakMinutes < 1 || settings.shortBreakMinutes > 30) {
        result.warnings.push('Short break minutes out of reasonable range');
      }
      
      if (settings.longBreakMinutes < 5 || settings.longBreakMinutes > 60) {
        result.warnings.push('Long break minutes out of reasonable range');
      }
      
      // Test boolean settings
      const booleanSettings = ['soundEnabled', 'notificationsEnabled', 'darkMode', 'reducedMotion', 'highContrast', 'largeText'];
      for (const setting of booleanSettings) {
        if (typeof settings[setting as keyof typeof settings] !== 'boolean') {
          result.passed = false;
          result.errors.push(`Invalid boolean setting: ${setting}`);
        }
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`Settings test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('Settings', result);
  }

  private testNotifications(state: AppState): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      const notifications = state.notifications || [];
      
      // Test notification structure
      for (const notification of notifications) {
        if (!notification.id || !notification.type || !notification.title || !notification.message) {
          result.passed = false;
          result.errors.push('Invalid notification structure');
          break;
        }
        
        if (typeof notification.read !== 'boolean') {
          result.passed = false;
          result.errors.push('Invalid notification read status');
          break;
        }
        
        if (!(notification.timestamp instanceof Date)) {
          result.passed = false;
          result.errors.push('Invalid notification timestamp');
          break;
        }
      }
      
      // Test notification limits
      if (notifications.length > 100) {
        result.warnings.push('High number of notifications (possible memory issue)');
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`Notifications test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('Notifications', result);
  }

  private testPerformance(): void {
    const result: TestResult = { passed: true, errors: [], warnings: [] };
    
    try {
      const report = performanceMonitor.getReport();
      
      // Check for slow components
      const slowComponents = Object.entries(report).filter(([_, data]) => data.avgRenderTime > 16);
      
      if (slowComponents.length > 0) {
        result.warnings.push(`Slow components detected: ${slowComponents.map(([name]) => name).join(', ')}`);
      }
      
      // Check memory usage if available
      if ('memory' in performance) {
        const memoryUsage = (performance as any).memory.usedJSHeapSize / 1024 / 1024;
        result.performance = {
          avgRenderTime: Object.values(report).reduce((sum, data) => sum + data.avgRenderTime, 0) / Object.keys(report).length || 0,
          memoryUsage,
        };
        
        if (memoryUsage > 100) { // 100MB threshold
          result.warnings.push(`High memory usage: ${memoryUsage.toFixed(1)}MB`);
        }
      }
      
    } catch (error) {
      result.passed = false;
      result.errors.push(`Performance test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    
    this.testResults.set('Performance', result);
  }

  getTestSummary(): { passed: number; failed: number; warnings: number } {
    const results = Array.from(this.testResults.values());
    
    return {
      passed: results.filter(r => r.passed).length,
      failed: results.filter(r => !r.passed).length,
      warnings: results.reduce((sum, r) => sum + r.warnings.length, 0),
    };
  }

  logResults(): void {
    console.group('📊 Test Results Summary');
    
    const summary = this.getTestSummary();
    console.log(`✅ Passed: ${summary.passed}`);
    console.log(`❌ Failed: ${summary.failed}`);
    console.log(`⚠️ Warnings: ${summary.warnings}`);
    
    console.group('Detailed Results:');
    for (const [testName, result] of this.testResults) {
      const emoji = result.passed ? '✅' : '❌';
      console.group(`${emoji} ${testName}`);
      
      if (result.errors.length > 0) {
        console.error('Errors:', result.errors);
      }
      
      if (result.warnings.length > 0) {
        console.warn('Warnings:', result.warnings);
      }
      
      if (result.performance) {
        console.log('Performance:', result.performance);
      }
      
      console.groupEnd();
    }
    console.groupEnd();
    
    console.groupEnd();
  }
}

/**
 * Quick test runner for development
 */
export function runQuickTests(state: AppState): boolean {
  const tester = new AppTester();
  const results = tester.runAllTests(state);
  
  tester.logResults();
  
  const summary = tester.getTestSummary();
  return summary.failed === 0;
}

/**
 * Performance benchmark for components
 */
export function benchmarkComponent(componentName: string, iterations: number = 10): Promise<number> {
  return new Promise((resolve) => {
    const times: number[] = [];
    let currentIteration = 0;
    
    const runIteration = () => {
      const start = performance.now();
      
      // Simulate component render
      requestAnimationFrame(() => {
        const end = performance.now();
        times.push(end - start);
        currentIteration++;
        
        if (currentIteration < iterations) {
          setTimeout(runIteration, 10);
        } else {
          const avgTime = times.reduce((sum, time) => sum + time, 0) / times.length;
          console.log(`Benchmark ${componentName}: ${avgTime.toFixed(2)}ms avg over ${iterations} iterations`);
          resolve(avgTime);
        }
      });
    };
    
    runIteration();
  });
}

/**
 * Memory usage tracker
 */
export function trackMemoryUsage(label: string): () => void {
  const initialMemory = 'memory' in performance ? (performance as any).memory.usedJSHeapSize : 0;
  const startTime = performance.now();
  
  return () => {
    const endTime = performance.now();
    const finalMemory = 'memory' in performance ? (performance as any).memory.usedJSHeapSize : 0;
    const memoryDelta = (finalMemory - initialMemory) / 1024 / 1024; // MB
    const duration = endTime - startTime;
    
    console.log(`Memory tracking ${label}: ${memoryDelta.toFixed(2)}MB change over ${duration.toFixed(2)}ms`);
  };
}

// Global test runner for development mode
if (process.env.NODE_ENV === 'development') {
  (window as any).runFocusGardenTests = runQuickTests;
  (window as any).benchmarkComponent = benchmarkComponent;
  (window as any).trackMemoryUsage = trackMemoryUsage;
}