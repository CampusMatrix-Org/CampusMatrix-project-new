"use client";
import React, { useState } from 'react';
import { PlusCircle, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { tasks, courses } from '@/lib/data';
import type { Task, Course } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { TaskDialog } from './task-dialog';
import { cn } from '@/lib/utils';

const priorityVariantMap = {
  high: 'destructive' as const,
  medium: 'secondary' as const,
  low: 'outline' as const,
};

function TaskCard({ task, course }: { task: Task, course?: Course }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-4">
            <Checkbox checked={task.completed} className="mt-1" />
            <div className="grid gap-1">
                <CardTitle className={cn("text-lg", task.completed && "line-through text-muted-foreground")}>{task.title}</CardTitle>
                <CardDescription>
                    Due: {format(task.dueDate, 'PPP')}
                </CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{task.description}</p>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Badge variant="outline" style={{ borderLeftColor: course?.color, borderLeftWidth: '3px' }}>
          {course?.name || 'General'}
        </Badge>
        <Badge variant={priorityVariantMap[task.priority]} className="capitalize">
          {task.priority}
        </Badge>
      </CardFooter>
    </Card>
  );
}


export function TaskList() {
    const [openDialog, setOpenDialog] = useState(false);
    const [allTasks, setAllTasks] = useState<Task[]>(tasks);
    
    const [showCompleted, setShowCompleted] = useState(false);
    const [priorityFilters, setPriorityFilters] = useState({
        high: true,
        medium: true,
        low: true,
    });
    
    const handleAddTask = (newTask: Omit<Task, 'id' | 'completed'>) => {
        const taskToAdd: Task = {
            ...newTask,
            id: `t${Date.now()}`,
            completed: false,
        };
        setAllTasks([taskToAdd, ...allTasks]);
    };
    
    const filteredTasks = allTasks.filter(task => {
        if (!showCompleted && task.completed) return false;
        if (!priorityFilters[task.priority]) return false;
        return true;
    }).sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

    return (
        <>
            <div className="flex items-center gap-4">
                <div className="flex-1" />
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1">
                            <Filter className="h-3.5 w-3.5" />
                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Filter</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Filter by</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuCheckboxItem checked={showCompleted} onCheckedChange={setShowCompleted}>
                            Show Completed
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                         <DropdownMenuLabel>Priority</DropdownMenuLabel>
                        <DropdownMenuCheckboxItem checked={priorityFilters.high} onCheckedChange={(checked) => setPriorityFilters(f => ({...f, high: !!checked}))}>
                            High
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem checked={priorityFilters.medium} onCheckedChange={(checked) => setPriorityFilters(f => ({...f, medium: !!checked}))}>
                            Medium
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuCheckboxItem checked={priorityFilters.low} onCheckedChange={(checked) => setPriorityFilters(f => ({...f, low: !!checked}))}>
                            Low
                        </DropdownMenuCheckboxItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button size="sm" className="gap-1" onClick={() => setOpenDialog(true)}>
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">New Task</span>
                </Button>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredTasks.map(task => (
                    <TaskCard key={task.id} task={task} course={courses.find(c => c.id === task.courseId)} />
                ))}
            </div>
            {filteredTasks.length === 0 && (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="mt-2 text-lg font-semibold">No tasks found</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Try adjusting your filters or creating a new task.</p>
                </div>
            )}
            <TaskDialog open={openDialog} onOpenChange={setOpenDialog} onSave={handleAddTask} />
        </>
    );
}
