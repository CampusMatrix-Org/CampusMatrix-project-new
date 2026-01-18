
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FullCalendar } from "@/components/calendar/full-calendar";
import { Plus, Calendar as CalendarIcon } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DayView } from '@/components/calendar/day-view';
import { WeekView } from '@/components/calendar/week-view';
import { useToast } from '@/hooks/use-toast';
import { TaskDialog } from '@/components/tasks/task-dialog';
import { useUser, useFirestore } from '@/firebase';
import { addTask } from '@/lib/firestore-actions';
import type { Task } from '@/lib/types';


export default function CalendarPage() {
    const [open, setOpen] = useState(false);
    const { toast } = useToast();
    const { user } = useUser();
    const firestore = useFirestore();

    const handleSync = () => {
        toast({
            title: "Coming Soon!",
            description: "Google Calendar synchronization is a planned feature.",
        });
    };
    
    const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed' | 'userId'>) => {
        if (user && firestore) {
          addTask(firestore, user.uid, newTaskData);
        }
        setOpen(false);
      };

    return (
        <div className="relative flex flex-col h-full gap-6">
            <Tabs defaultValue="week" className="flex-1 flex flex-col h-full gap-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <h1 className="text-3xl font-bold">Calendar</h1>
                    <div className="flex items-center gap-4 ml-auto">
                         <TabsList>
                            <TabsTrigger value="month">Month</TabsTrigger>
                            <TabsTrigger value="week">Week</TabsTrigger>
                            <TabsTrigger value="day">Day</TabsTrigger>
                        </TabsList>
                        <Button variant="outline" className="hidden sm:flex" onClick={handleSync}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            Sync with Google Calendar
                        </Button>
                    </div>
                </div>

                <div className="flex-1 h-full">
                    <TabsContent value="month" className="h-full m-0">
                        <FullCalendar />
                    </TabsContent>
                    <TabsContent value="week" className="h-full m-0">
                         <WeekView />
                    </TabsContent>
                    <TabsContent value="day" className="h-full m-0">
                        <DayView />
                    </TabsContent>
                </div>
             </Tabs>

            <Button className="absolute bottom-8 right-8 h-16 w-16 rounded-full shadow-lg" size="icon" onClick={() => setOpen(true)}>
                <Plus className="h-8 w-8" />
                <span className="sr-only">Add Event</span>
            </Button>
            
            <TaskDialog open={open} onOpenChange={setOpen} onSave={handleAddTask} />
        </div>
    );
}
