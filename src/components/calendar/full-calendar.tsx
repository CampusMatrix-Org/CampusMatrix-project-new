
"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { 
    format, 
    isSameDay, 
    startOfToday, 
    isSameMonth,
    parseISO,
} from 'date-fns';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, buttonVariants } from '../ui/button';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';
import { useTasks } from '@/hooks/useTasks';
import { useExams } from '@/hooks/useExams';
import { useCourses } from '@/hooks/useCourses';
import { CalendarEvent } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

function EventItem({ event }: { event: CalendarEvent }) {
    const { courses } = useCourses();
    const course = courses?.find(c => c.id === event.courseId);

    return (
        <div className="flex items-center gap-4 py-3">
             <div className={cn("h-12 w-1.5 rounded-full")} style={{ backgroundColor: course?.color || 'hsl(var(--primary))' }} />
            <div>
                <p className="font-semibold">{event.title}</p>
                <p className="text-sm text-muted-foreground">{format(event.date, 'p')}</p>
            </div>
        </div>
    )
}

export function FullCalendar() {
  const today = startOfToday();
  const [selectedDay, setSelectedDay] = useState<Date>(today);
  const [currentMonth, setCurrentMonth] = useState(startOfToday());
  const [isClient, setIsClient] = useState(false);

  const { tasks, isLoading: tasksLoading } = useTasks();
  const { exams, isLoading: examsLoading } = useExams();

  const calendarEvents = useMemo(() => {
    const taskEvents: CalendarEvent[] = (tasks || []).map(task => ({
        id: `task-${task.id}`,
        title: task.title,
        date: parseISO(task.dueDate),
        type: 'task',
        courseId: task.courseId
    }));
    const examEvents: CalendarEvent[] = (exams || []).map(exam => ({
        id: `exam-${exam.id}`,
        title: `Exam: ${exam.name}`,
        date: parseISO(exam.date),
        type: 'exam',
        courseId: exam.courseId
    }));
    return [...taskEvents, ...examEvents];
  }, [tasks, exams]);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const dailyEvents = calendarEvents
    .filter(event => isSameDay(event.date, selectedDay))
    .sort((a,b) => a.date.getTime() - b.date.getTime());

  const isLoading = tasksLoading || examsLoading;

  return (
    <Card className="h-full flex flex-col">
        <Calendar
            mode="single"
            selected={selectedDay}
            onSelect={(day) => day && setSelectedDay(day)}
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            className="p-0 h-full"
            classNames={{
                root: "w-full h-full flex flex-col p-4",
                months: "flex-1",
                month: "w-full h-full flex flex-col",
                caption: "flex items-center justify-between mb-4",
                caption_label: "text-lg font-bold",
                nav: "flex items-center gap-2",
                nav_button: cn(
                    buttonVariants({ variant: "outline" }),
                    "h-8 w-8 bg-transparent p-0"
                ),
                table: "w-full h-full border-collapse",
                head_row: "flex w-full",
                row: "flex w-full mt-2",
                head_cell: "w-full text-center text-muted-foreground text-sm font-normal py-2",
                cell: "w-full h-full text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
                day: cn("w-full h-full rounded-md transition-colors hover:bg-accent aspect-square flex items-center justify-center", 
                    "aria-selected:bg-primary aria-selected:text-primary-foreground aria-selected:hover:bg-primary/90"
                ),
                day_selected: "bg-primary text-primary-foreground hover:bg-primary/90 focus:bg-primary/90",
                day_today: "bg-accent text-accent-foreground",
                day_outside: "text-muted-foreground/50",
            }}
            components={{
                IconLeft: () => <ChevronLeft className="h-4 w-4" />,
                IconRight: () => <ChevronRight className="h-4 w-4" />,
                 DayContent: ({ date }) => {
                    const dailyEventsCount = calendarEvents.filter(event => isSameDay(event.date, date)).length;
                    return (
                        <div className="relative w-full h-full flex items-center justify-center">
                            <span>{format(date, 'd')}</span>
                            {dailyEventsCount > 0 && isSameMonth(date, currentMonth) && (
                                <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary" />
                            )}
                        </div>
                    );
                },
            }}
        />
    </Card>
  );
}
