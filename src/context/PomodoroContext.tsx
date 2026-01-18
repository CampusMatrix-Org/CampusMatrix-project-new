
'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode, useCallback } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { addStudySession } from '@/lib/firestore-actions';
import { useToast } from '@/hooks/use-toast';
import type { StudySessionCreationData } from '@/lib/types';

type SessionType = 'work' | 'shortBreak' | 'longBreak';

interface PomodoroContextType {
  durations: {
    work: number;
    shortBreak: number;
    longBreak: number;
  };
  sessionType: SessionType;
  timeRemaining: number;
  isActive: boolean;
  completedSessions: number;
  toggleTimer: (metadata?: { courseId: string | null; taskName: string | null }) => void;
  resetTimer: () => void;
  selectSession: (type: SessionType) => void;
  handleDurationChange: (type: SessionType, value: string) => void;
  formatTime: (seconds: number) => string;
}

const PomodoroContext = createContext<PomodoroContextType | undefined>(undefined);

export function PomodoroProvider({ children }: { children: ReactNode }) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const [durations, setDurations] = useState({
    work: 25,
    shortBreak: 5,
    longBreak: 15,
  });
  const [sessionType, setSessionType] = useState<SessionType>('work');
  const [timeRemaining, setTimeRemaining] = useState(durations.work * 60);
  const [isActive, setIsActive] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [currentSessionMetadata, setCurrentSessionMetadata] = useState<{ courseId: string | null; taskName: string | null }>({ courseId: null, taskName: null });


  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  const handleSessionEnd = useCallback(() => {
    if (sessionType === 'work' && user && firestore && sessionStartTime) {
      const sessionData: StudySessionCreationData = {
        startTime: sessionStartTime.toISOString(),
        endTime: new Date().toISOString(),
        focusTime: durations.work,
        breakTime: 0,
      };

      if (currentSessionMetadata.courseId) {
        sessionData.courseId = currentSessionMetadata.courseId;
      }
      if (currentSessionMetadata.taskName) {
        sessionData.taskTitle = currentSessionMetadata.taskName;
      }

      addStudySession(firestore, user.uid, sessionData);

      toast({
          title: "Focus session saved!",
          description: "Your progress has been updated."
      })

      const newCompleted = completedSessions + 1;
      setCompletedSessions(newCompleted);
      if (newCompleted % 4 === 0) {
        setSessionType('longBreak');
      } else {
        setSessionType('shortBreak');
      }
    } else {
      setSessionType('work');
    }
  }, [sessionType, user, firestore, sessionStartTime, durations.work, currentSessionMetadata, toast, completedSessions]);

  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(time => time - 1);
      }, 1000);
    } else if (isActive && timeRemaining === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      setIsActive(false);
      handleSessionEnd();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeRemaining, handleSessionEnd]);
  
  useEffect(() => {
    setTimeRemaining(durations[sessionType] * 60);
  }, [durations]);

  useEffect(() => {
    if (!isActive) {
      setTimeRemaining(durations[sessionType] * 60);
    }
  }, [sessionType]);


  const toggleTimer = (metadata?: { courseId: string | null; taskName: string | null }) => {
    if (!isActive && sessionType === 'work') {
        setSessionStartTime(new Date());
        setCurrentSessionMetadata({ 
            courseId: metadata?.courseId || null, 
            taskName: metadata?.taskName || null 
        });
    }
    setIsActive(!isActive);
  };
  
  const selectSession = (type: SessionType) => {
    setIsActive(false);
    setSessionType(type);
  };

  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeRemaining(durations[sessionType] * 60);
  }, [durations, sessionType]);

  const handleDurationChange = (type: SessionType, value: string) => {
    const newDuration = parseInt(value, 10);
    if (!isNaN(newDuration) && newDuration > 0) {
      setDurations(prev => ({...prev, [type]: newDuration}));
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const value = {
    durations,
    sessionType,
    timeRemaining,
    isActive,
    completedSessions,
    toggleTimer,
    resetTimer,
    selectSession,
    handleDurationChange,
    formatTime,
  };

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (context === undefined) {
    throw new Error('usePomodoro must be used within a PomodoroProvider');
  }
  return context;
}
