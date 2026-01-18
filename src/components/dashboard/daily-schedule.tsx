'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { isToday, format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { Task } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

function DailyScheduleEvent({ event }: { event: Task }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  return (
    <div className="flex items-center gap-4 py-2">
      <div className="w-28 text-muted-foreground font-medium">
        {isClient ? format(new Date(event.dueDate), 'p') : <Skeleton className="h-5 w-20" />}
      </div>
      <div className="h-10 w-1 bg-primary rounded-full" />
      <p className="font-medium">{event.title}</p>
    </div>
  );
}

export function DailySchedule() {
  const [isClient, setIsClient] = useState(false);
  const { tasks, isLoading } = useTasks();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const today = new Date();
  const todayEvents = (tasks || [])
    .filter(e => isClient && isToday(new Date(e.dueDate)))
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Today's Schedule</CardTitle>
        <div className="text-sm text-muted-foreground flex items-center gap-2">
            <CalendarIcon className="h-4 w-4" />
            <span>{isClient ? format(today, 'E, MMM d') : 'Loading...'}</span>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
            <Skeleton className="h-10 rounded-md" />
          </div>
        ) : isClient && todayEvents.length > 0 ? (
          <div className="space-y-2">
            {todayEvents.map(event => (
              <DailyScheduleEvent key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-8 h-48">
            <CalendarIcon className="h-12 w-12 text-muted-foreground" />
            <p className="mt-4 font-medium">Nothing scheduled for today!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
