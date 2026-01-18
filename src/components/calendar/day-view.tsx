
"use client";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { format, isSameDay, addDays, subDays, parseISO, getHours, getMinutes, setHours, setMinutes, setSeconds, isPast, isToday } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useTasks } from '@/hooks/useTasks';
import { useExams } from '@/hooks/useExams';
import { useCourses } from '@/hooks/useCourses';
import { CalendarEvent, Task } from '@/lib/types';
import { motion, PanInfo } from 'framer-motion';
import { useUser, useFirestore } from '@/firebase';
import { updateDoc, doc } from 'firebase/firestore';


const HOUR_HEIGHT = 96; // Corresponds to h-24
const SNAP_INTERVAL = 15; // Snap to every 15 minutes

function findNextAvailableSlot(startTime: Date, durationMinutes: number, events: CalendarEvent[]): Date {
    let proposedTime = startTime;
    let isSlotFree = false;

    while (!isSlotFree) {
        isSlotFree = true;
        const proposedEndTime = new Date(proposedTime.getTime() + durationMinutes * 60000);

        for (const event of events) {
            const eventStart = event.date;
            const eventEnd = new Date(event.date.getTime() + (event.duration || 60) * 60000);

            // Check for overlap
            if (proposedTime < eventEnd && proposedEndTime > eventStart) {
                isSlotFree = false;
                proposedTime = new Date(eventEnd.getTime() + 1 * 60000); // Move to 1 minute after the conflicting event
                break;
            }
        }
    }
    return proposedTime;
}


function HourSlot({ hour, onAddEvent }: { hour: number, onAddEvent: (hour: number) => void }) {
    return (
        <div className="relative h-24 border-t border-border flex items-center justify-center">
            <span className="absolute -top-3 left-2 text-sm text-muted-foreground">{format(new Date().setHours(hour), 'ha')}</span>
             <Button variant="ghost" size="icon" className="h-full w-full opacity-0 hover:opacity-100 transition-opacity" onClick={() => onAddEvent(hour)}>
                <Plus className="h-5 w-5 text-muted-foreground" />
             </Button>
        </div>
    )
}

function DayViewContent({ day, events }: { day: Date; events: CalendarEvent[] }) {
    const [isClient, setIsClient] = useState(false);
    const { courses } = useCourses();
    const { user } = useUser();
    const firestore = useFirestore();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const dayEvents = useMemo(() => events
        .filter(e => isSameDay(e.date, day))
        .sort((a,b) => a.date.getTime() - b.date.getTime())
    , [events, day]);

    const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo, calendarEvent: CalendarEvent) => {
        if (!containerRef.current || !user || !firestore) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const dropY = info.point.y - containerRect.top;
        
        const hour = Math.floor(dropY / HOUR_HEIGHT);
        const minuteFraction = (dropY % HOUR_HEIGHT) / HOUR_HEIGHT;
        const minute = Math.round(minuteFraction * 60 / SNAP_INTERVAL) * SNAP_INTERVAL;

        let newDate = setSeconds(setMinutes(setHours(day, hour), minute), 0);

        if (isPast(newDate)) {
             newDate = setSeconds(setMinutes(setHours(new Date(), getHours(new Date())), getMinutes(new Date())), 0);
        }

        const otherEvents = dayEvents.filter(e => e.id !== calendarEvent.id);
        const finalDate = findNextAvailableSlot(newDate, calendarEvent.duration || 60, otherEvents);
        
        const [type, id] = calendarEvent.id.split('-');
        const collectionName = type === 'task' ? 'tasks' : 'exams';
        const docRef = doc(firestore, `users/${user.uid}/${collectionName}`, id);

        const dateField = type === 'task' ? 'dueDate' : 'date';

        updateDoc(docRef, { [dateField]: finalDate.toISOString() });
    };

    return (
        <div className="relative" ref={containerRef}>
            {Array.from({ length: 24 }).map((_, hour) => (
                <HourSlot key={hour} hour={hour} onAddEvent={(h) => console.log(`Add event on ${format(day, 'yyyy-MM-dd')} at ${h}:00`)} />
            ))}
            {isClient && dayEvents.map(event => {
                const course = courses?.find(c => c.id === event.courseId);
                const top = getHours(event.date) * HOUR_HEIGHT + (getMinutes(event.date) / 60 * HOUR_HEIGHT);
                const duration = event.duration || 60; // default to 60 minutes
                const height = (duration / 60) * HOUR_HEIGHT;

                return (
                     <motion.div
                        key={event.id}
                        drag="y"
                        dragMomentum={false}
                        dragConstraints={containerRef}
                        onDragEnd={(e, info) => handleDragEnd(e, info, event)}
                        className="absolute w-[calc(100%-4.5rem)] left-16 p-3 shadow-lg z-10 rounded-lg cursor-grab active:cursor-grabbing"
                        style={{ top: `${top}px`, height: `${height}px`, backgroundColor: course?.color || 'hsl(var(--primary))' }}
                     >
                        <CardTitle className="text-base text-primary-foreground truncate">{event.title}</CardTitle>
                        <CardDescription className="text-primary-foreground/80">{format(event.date, 'p')}</CardDescription>
                    </motion.div>
                )
            })}
        </div>
    );
}

export function DayView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isClient, setIsClient] = useState(false);

  const { tasks, isLoading: tasksLoading } = useTasks();
  const { exams, isLoading: examsLoading } = useExams();

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    const taskEvents: CalendarEvent[] = (tasks || []).map(task => ({
        id: `task-${task.id}`,
        title: task.title,
        date: parseISO(task.dueDate),
        type: 'task',
        courseId: task.courseId,
        duration: 60, // Default duration for tasks
    }));
    const examEvents: CalendarEvent[] = (exams || []).map(exam => ({
        id: `exam-${exam.id}`,
        title: `Exam: ${exam.name}`,
        date: parseISO(exam.date),
        type: 'exam',
        courseId: exam.courseId,
        duration: 120, // Default duration for exams
    }));
    return [...taskEvents, ...examEvents];
  }, [tasks, exams]);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const goToPreviousDay = () => setCurrentDate(subDays(currentDate, 1));
  const goToNextDay = () => setCurrentDate(addDays(currentDate, 1));


  return (
    <Card className="flex-1 flex flex-col h-full">
        <CardHeader className="flex-row items-center justify-between">
            {isClient ? (
                <CardTitle>{format(currentDate, 'EEEE, MMMM d, yyyy')}</CardTitle>
            ): (
                 <div className="h-8 bg-muted rounded-md animate-pulse w-48" />
            )}
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPreviousDay}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setCurrentDate(new Date())} disabled={isToday(currentDate)}>
                    Today
                </Button>
                <Button variant="outline" size="icon" onClick={goToNextDay}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-0">
             <div className="flex">
                <div className="w-16 border-r" />
                <div className="flex-1">
                     <DayViewContent day={currentDate} events={calendarEvents} />
                </div>
            </div>
        </CardContent>
    </Card>
  );
}
