
'use client';
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '../ui/badge';
import { useTasks } from '@/hooks/useTasks';
import { useCourses } from '@/hooks/useCourses';
import { useUser, useFirestore } from '@/firebase';
import { updateTaskCompletion } from '@/lib/firestore-actions';
import { Task } from '@/lib/types';
import { format, isToday, isTomorrow } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

function TaskItem({ task, courseName }: { task: Task; courseName: string }) {
  const { user } = useUser();
  const firestore = useFirestore();

  const handleCheckedChange = (checked: boolean) => {
    if (user && firestore) {
      updateTaskCompletion(firestore, user.uid, task.id, checked);
    }
  };

  const getDueDate = (date: Date) => {
    if (isToday(date)) return 'Due Today';
    if (isTomorrow(date)) return 'Due Tomorrow';
    return `Due ${format(date, 'E, MMM d')}`;
  };

  return (
    <div className="flex items-center gap-4 py-2">
      <Checkbox
        id={`dashboard-task-${task.id}`}
        checked={task.completed}
        onCheckedChange={handleCheckedChange}
        className="h-5 w-5"
      />
      <div className="flex-1">
        <label
          htmlFor={`dashboard-task-${task.id}`}
          className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : ''}`}
        >
          {task.title}
        </label>
        <div className="flex items-center gap-2">
            <Badge variant="outline">{courseName}</Badge>
            <p className="text-sm text-muted-foreground">{getDueDate(new Date(task.dueDate))}</p>
        </div>
      </div>
      {task.priority === 'high' && !task.completed && (
        <Badge variant="destructive" className="hidden sm:inline-flex">High Priority</Badge>
      )}
    </div>
  );
}

export function UpcomingTasks() {
  const { tasks, isLoading: tasksLoading } = useTasks();
  const { courses, isLoading: coursesLoading } = useCourses();

  const upcoming = (tasks || [])
    .filter(task => !task.completed)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5); // Show top 5 upcoming tasks

  const isLoading = tasksLoading || coursesLoading;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center">
        <CardTitle>Upcoming Tasks</CardTitle>
        <Link href="/tasks" className="ml-auto text-sm font-medium text-primary hover:underline">
            View all
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        ) : upcoming.length > 0 ? (
          <div className="space-y-2">
            {upcoming.map(task => {
                const course = courses?.find(c => c.id === task.courseId);
                return <TaskItem key={task.id} task={task} courseName={course?.name || 'General'} />;
            })}
          </div>
        ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 h-48">
                 <h3 className="text-lg font-semibold">All caught up!</h3>
                <p className="text-sm text-muted-foreground">You have no upcoming tasks.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
