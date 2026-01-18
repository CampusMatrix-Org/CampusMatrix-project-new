
"use client";
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { format, isSameDay, eachDayOfInterval, startOfWeek, endOfWeek, isToday, addDays, subDays, parseISO, getHours, getMinutes, set, isPast } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useTasks } from '@/hooks/useTasks';
import { useExams } from '@/hooks/useExams';
import { useCourses } from '@/hooks/useCourses';
import { CalendarEvent } from '@/lib/types';
import { motion, PanInfo } from 'framer-motion';
import { useUser, useFirestore } from '@/firebase';
import { updateDoc, doc } from 'firebase/firestore';


const HOUR_HEIGHT = 80; // h-20
const SNAP_INTERVAL = 15; // 15 minutes

function findNextAvailableSlot(startTime: Date, durationMinutes: number, events: CalendarEvent[]): Date {
    let proposedTime = startTime;
    let isSlotFree = false;

    while (!isSlotFree) {
        isSlotFree = true;
        const proposedEndTime = new Date(proposedTime.getTime() + durationMinutes * 60000);

        for (const event of events) {
            if (!isSameDay(proposedTime, event.date)) continue;

            const eventStart = event.date;
            const eventEnd = new Date(event.date.getTime() + (event.duration || 60) * 60000);
            
            if (proposedTime < eventEnd && proposedEndTime > eventStart) {
                isSlotFree = false;
                proposedTime = new Date(eventEnd.getTime() + 1 * 60000);
                break;
            }
        }
    }
    return proposedTime;
}

function HourSlot({ hour, onAddEvent }: { hour: number, onAddEvent: (hour: number) => void }) {
    return (
        <div className="relative h-20 border-t border-border flex items-center justify-center">
            <span className="absolute -top-3 left-2 text-xs text-muted-foreground">{format(new Date().setHours(hour), 'ha')}</span>
             <Button variant="ghost" size="icon" className="h-full w-full opacity-0 hover:opacity-100 transition-opacity" onClick={() => onAddEvent(hour)}>
                <Plus className="h-5 w-5 text-muted-foreground" />
             </Button>
        </div>
    )
}

function DayColumn({ day, events }: { day: Date; events: CalendarEvent[] }) {
    const [isClient, setIsClient] = useState(false);
    const { courses } = useCourses();
    const { user } = useUser();
    const firestore = useFirestore();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const dayEvents = useMemo(() => events.filter(e => isSameDay(e.date, day)), [events, day]);

    const handleDragEnd = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo, calendarEvent: CalendarEvent) => {
        if (!containerRef.current || !user || !firestore) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const dropY = info.point.y - containerRect.top;
        
        const hour = Math.floor(dropY / HOUR_HEIGHT);
        const minuteFraction = (dropY % HOUR_HEIGHT) / HOUR_HEIGHT;
        const minute = Math.round(minuteFraction * 60 / SNAP_INTERVAL) * SNAP_INTERVAL;

        let newDate = set(day, { hours: hour, minutes: minute, seconds: 0, milliseconds: 0 });

        if (isPast(newDate)) {
             newDate = set(new Date(), { seconds: 0, milliseconds: 0 });
        }

        const otherEvents = events.filter(e => e.id !== calendarEvent.id);
        const finalDate = findNextAvailableSlot(newDate, calendarEvent.duration || 60, otherEvents);
        
        const [type, id] = calendarEvent.id.split('-');
        const collectionName = type === 'task' ? 'tasks' : 'exams';
        const docRef = doc(firestore, `users/${user.uid}/${collectionName}`, id);

        const dateField = type === 'task' ? 'dueDate' : 'date';

        updateDoc(docRef, { [dateField]: finalDate.toISOString() });
    };

    return (
        <div className="flex-1 border-r" ref={containerRef}>
            <div className="text-center py-2 border-b sticky top-0 bg-card z-20">
                <p className={cn("text-sm text-muted-foreground", isToday(day) && "font-semibold")}>{format(day, 'EEE')}</p>
                <p className={cn("text-2xl font-bold", isToday(day) && "text-primary")}>{format(day, 'd')}</p>
            </div>
            <div className="relative">
                {Array.from({ length: 24 }).map((_, hour) => (
                    <HourSlot key={hour} hour={hour} onAddEvent={(h) => console.log(`Add event on ${format(day, 'yyyy-MM-dd')} at ${h}:00`)} />
                ))}
                {isClient && dayEvents.map(event => {
                    const course = courses?.find(c => c.id === event.courseId);
                    const top = getHours(event.date) * HOUR_HEIGHT + (getMinutes(event.date) / 60 * HOUR_HEIGHT);
                    const duration = event.duration || 60;
                    const height = (duration / 60) * HOUR_HEIGHT;

                    return (
                        <motion.div 
                            key={event.id}
                            drag="y"
                            dragMomentum={false}
                            dragConstraints={containerRef}
                            onDragEnd={(e, info) => handleDragEnd(e, info, event)}
                            className="absolute w-[95%] left-1/2 -translate-x-1/2 p-2 shadow-lg z-10 rounded-lg cursor-grab active:cursor-grabbing"
                            style={{ top: `${top}px`, height: `${height}px`, backgroundColor: course?.color || 'hsl(var(--primary))' }}
                        >
                            <p className="text-xs font-semibold text-primary-foreground truncate">{event.title}</p>
                            <p className="text-xs text-primary-foreground/80">{format(event.date, 'p')}</p>
                        </motion.div>
                    )
                })}
            </div>
        </div>
    );
}

export function WeekView() {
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
        duration: 60
    }));
    const examEvents: CalendarEvent[] = (exams || []).map(exam => ({
        id: `exam-${exam.id}`,
        title: `Exam: ${exam.name}`,
        date: parseISO(exam.date),
        type: 'exam',
        courseId: exam.courseId,
        duration: 120
    }));
    return [...taskEvents, ...examEvents];
  }, [tasks, exams]);


  useEffect(() => {
    setIsClient(true);
  }, []);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  const goToPreviousWeek = () => setCurrentDate(subDays(currentDate, 7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));


  return (
    <Card className="flex-1 flex flex-col h-full">
        <CardHeader className="flex-row items-center justify-between sticky top-0 bg-card/95 z-30 backdrop-blur-sm">
            {isClient ? (
                <CardTitle>{format(weekStart, 'MMMM yyyy')}</CardTitle>
            ): (
                <div className="h-8 bg-muted rounded-md animate-pulse w-32" />
            )}
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={goToPreviousWeek}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" onClick={() => setCurrentDate(new Date())} disabled={isToday(currentDate) && isSameDay(startOfWeek(new Date(), {weekStartsOn: 1}), weekStart)}>
                    Today
                </Button>
                <Button variant="outline" size="icon" onClick={goToNextWeek}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto p-0">
             <div className="flex">
                <div className="w-16 border-r sticky left-0 bg-card z-20">
                     {Array.from({ length: 24 }).map((_, hour) => (
                        <div key={hour} className="relative h-20 border-t flex items-center justify-center">
                            <span className="absolute -top-3 left-2 text-xs text-muted-foreground">{format(new Date().setHours(hour), 'ha')}</span>
                        </div>
                    ))}
                </div>
                {weekDays.map(day => (
                    <DayColumn key={day.toString()} day={day} events={calendarEvents} />
                ))}
            </div>
        </CardContent>
    </Card>
  );
}
