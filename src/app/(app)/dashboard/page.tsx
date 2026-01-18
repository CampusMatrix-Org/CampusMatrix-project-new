'use client';

import { useState } from 'react';
import { UpcomingTasks } from '@/components/dashboard/upcoming-tasks';
import { DailySchedule } from '@/components/dashboard/daily-schedule';
import { StressMeter } from '@/components/dashboard/stress-meter';
import { ProgressOverview } from '@/components/dashboard/progress-overview';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { TaskDialog } from '@/components/tasks/task-dialog';
import { useUser, useFirestore } from '@/firebase';
import { addTask } from '@/lib/firestore-actions';
import type { Task } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScheduleDisplay } from '@/components/time-table/schedule-display';

export default function DashboardPage() {
  const [openDialog, setOpenDialog] = useState(false);
  const { user } = useUser();
  const firestore = useFirestore();

  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed' | 'userId'>) => {
    if (user && firestore) {
      addTask(firestore, user.uid, newTaskData);
    }
    setOpenDialog(false);
  };

  return (
    <div className="relative h-full">
      <Tabs defaultValue="overview" className="h-full space-y-6">
        <div className="flex items-center">
            <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="timetable">Time Table</TabsTrigger>
            </TabsList>
        </div>
        <TabsContent value="overview" className="mt-0">
            <div className="grid gap-8 md:grid-cols-2">
                <UpcomingTasks />
                <DailySchedule />
                <Link href="/progress">
                  <ProgressOverview />
                </Link>
                <StressMeter />
            </div>
        </TabsContent>
        <TabsContent value="timetable" className="mt-0">
            <ScheduleDisplay />
        </TabsContent>
      </Tabs>

      <Button
        className="absolute bottom-8 right-8 h-16 w-16 rounded-full shadow-lg"
        size="icon"
        onClick={() => setOpenDialog(true)}
      >
        <Plus className="h-8 w-8" />
        <span className="sr-only">Add Task</span>
      </Button>
      <TaskDialog open={openDialog} onOpenChange={setOpenDialog} onSave={handleAddTask} />
    </div>
  );
}
