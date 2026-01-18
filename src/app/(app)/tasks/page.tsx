
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Task, Course } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format, isThisWeek, isToday, isPast } from 'date-fns';
import { Plus, List, LayoutGrid, AlertCircle, Calendar, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TaskDialog } from '@/components/tasks/task-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTasks } from '@/hooks/useTasks';
import { useUser, useFirestore } from '@/firebase';
import { addTask, updateTaskStatus, updateTaskCompletion } from '@/lib/firestore-actions';
import { useCourses } from '@/hooks/useCourses';
import Link from 'next/link';


const priorityVariantMap = {
  high: 'destructive' as const,
  medium: 'secondary' as const,
  low: 'outline' as const,
};

function TaskItem({ task, courses }: { task: Task, courses: Course[] }) {
  const course = courses.find(c => c.id === task.courseId);
  const firestore = useFirestore();
  const { user } = useUser();

  const handleCheckedChange = (checked: boolean) => {
    if (user && firestore) {
      updateTaskCompletion(firestore, user.uid, task.id, checked);
    }
  }

  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-lg bg-card p-4 shadow-sm transition-all',
        task.completed && 'opacity-60'
      )}
    >
      <div className="h-full w-1.5 rounded-full" style={{ backgroundColor: course?.color || 'hsl(var(--primary))' }} />
      <Checkbox
        id={`task-${task.id}`}
        checked={task.completed}
        onCheckedChange={(checked) => handleCheckedChange(!!checked)}
        className="h-5 w-5"
      />
      <div className="flex-1">
        <label
          htmlFor={`task-${task.id}`}
          className={cn(
            'font-medium',
            task.completed && 'line-through text-muted-foreground'
          )}
        >
          {task.title}
        </label>
        <div className="flex items-center gap-2">
            <Badge variant="outline">{course?.name || 'General'}</Badge>
            {task.priority === 'high' && !task.completed && (
                <Badge variant="destructive" className="hidden sm:inline-flex">HIGH PRIORITY</Badge>
            )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground hidden sm:block">Due {format(new Date(task.dueDate), 'E, MMM d')}</p>
       <Link href={`/study-tools/pomodoro?task=${encodeURIComponent(task.title)}&courseId=${task.courseId}`}>
        <Button variant="ghost" size="icon">
          <Play className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}

const BoardColumn = ({ title, tasks, status, courses }: { title: string; tasks: Task[]; status: Task['status'], courses: Course[]}) => {
  const { user } = useUser();
  const firestore = useFirestore();

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    const taskId = e.dataTransfer.getData('taskId');
    if (user && firestore) {
      updateTaskStatus(firestore, user.uid, taskId, status);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex-1 rounded-lg bg-muted/50 p-4"
    >
      <h3 className="mb-4 text-lg font-semibold capitalize">{title}</h3>
      <div className="space-y-3">
        <AnimatePresence>
        {tasks.map(task => (
          <BoardTaskCard key={task.id} task={task} courses={courses}/>
        ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

const BoardTaskCard = ({ task, courses }: { task: Task, courses: Course[] }) => {
    const course = courses.find(c => c.id === task.courseId);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData('taskId', task.id);
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            draggable="true"
            onDragStart={handleDragStart}
            className="cursor-grab active:cursor-grabbing"
        >
            <Card>
                <CardHeader className="p-4 flex flex-row items-start justify-between">
                    <CardTitle className="text-base">{task.title}</CardTitle>
                    <Link href={`/study-tools/pomodoro?task=${encodeURIComponent(task.title)}&courseId=${task.courseId}`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                            <Play className="h-4 w-4" />
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <Badge variant="outline" style={{ borderLeftColor: course?.color, borderLeftWidth: '3px' }}>
                          {course?.name || 'General'}
                        </Badge>
                        <Badge variant={priorityVariantMap[task.priority]} className="capitalize">
                            {task.priority}
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
};

type DateFilter = 'all' | 'today' | 'this-week' | 'overdue';

export default function TasksPage() {
  const [openDialog, setOpenDialog] = useState(false);
  const [view, setView] = useState<'list' | 'board'>('list');
  const [priorityFilters, setPriorityFilters] = useState({
    high: true,
    medium: true,
    low: true,
  });
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const { user } = useUser();
  const firestore = useFirestore();

  const { tasks, isLoading } = useTasks();
  const { courses, isLoading: coursesLoading } = useCourses();

  const filteredTasks = (tasks || []).filter(task => {
    if (!priorityFilters[task.priority]) return false;
    
    const dueDate = new Date(task.dueDate);
    switch (dateFilter) {
        case 'today':
            if (!isToday(dueDate)) return false;
            break;
        case 'this-week':
            if (!isThisWeek(dueDate, { weekStartsOn: 1 })) return false;
            break;
        case 'overdue':
            if (!isPast(dueDate) || isToday(dueDate)) return false;
            break;
        default:
            break;
    }
    
    return true;
  });

  const highPriorityTasks = filteredTasks.filter(task => task.priority === 'high' && !task.completed);
  const dueThisWeekTasks = filteredTasks.filter(task => 
    !task.completed && 
    task.priority !== 'high' && 
    isThisWeek(new Date(task.dueDate), { weekStartsOn: 1 })
  );
  const otherTasks = filteredTasks.filter(task => 
    !highPriorityTasks.includes(task) && 
    !dueThisWeekTasks.includes(task)
  );

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const inProgressTasks = filteredTasks.filter(t => t.status === 'in-progress');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');

  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed' | 'userId'>) => {
    if (user && firestore) {
      addTask(firestore, user.uid, newTaskData);
    }
    setOpenDialog(false);
  };
  
  const allCourses = courses || [];

  return (
    <div className="relative h-full flex flex-col">
      <div className="space-y-6 flex-shrink-0">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <h1 className="text-3xl font-bold">Task Management</h1>
            <div className="ml-auto flex items-center gap-2">
                <Button variant={view === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setView('list')}><List className="mr-2 h-4 w-4"/>List View</Button>
                <Button variant={view === 'board' ? 'default' : 'ghost'} size="sm" onClick={() => setView('board')}> <LayoutGrid className="mr-2 h-4 w-4"/>Board View</Button>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><AlertCircle className="mr-2 h-4 w-4"/>Priority</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Filter by Priority</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={priorityFilters.high}
                  onCheckedChange={(checked) => setPriorityFilters(f => ({...f, high: !!checked}))}
                >
                  High
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={priorityFilters.medium}
                  onCheckedChange={(checked) => setPriorityFilters(f => ({...f, medium: !!checked}))}
                >
                  Medium
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={priorityFilters.low}
                  onCheckedChange={(checked) => setPriorityFilters(f => ({...f, low: !!checked}))}
                >
                  Low
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm"><Calendar className="mr-2 h-4 w-4"/>Due Date</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Filter by Due Date</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={dateFilter} onValueChange={(value) => setDateFilter(value as DateFilter)}>
                    <DropdownMenuRadioItem value="all">All</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="today">Today</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="this-week">This Week</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="overdue">Overdue</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
        
        {view === 'list' ? (
          <div className="space-y-6 mt-6 overflow-y-auto pr-4">
            {isLoading || coursesLoading ? <p>Loading tasks...</p> : (
              <>
                {highPriorityTasks.length > 0 && (
                    <div className="space-y-2">
                        <h2 className="text-lg font-semibold">High Priority</h2>
                        <div className="space-y-3">
                            {highPriorityTasks.map(task => <TaskItem key={task.id} task={task} courses={allCourses} />)}
                        </div>
                    </div>
                )}
                
                {dueThisWeekTasks.length > 0 && (
                    <div className="space-y-2">
                        <h2 className="text-lg font-semibold">Due This Week</h2>
                        <div className="space-y-3">
                            {dueThisWeekTasks.map(task => <TaskItem key={task.id} task={task} courses={allCourses} />)}
                        </div>
                    </div>
                )}

                {otherTasks.length > 0 && (
                    <div className="space-y-2">
                        <h2 className="text-lg font-semibold">Other Tasks</h2>
                        <div className="space-y-3">
                            {otherTasks.map(task => <TaskItem key={task.id} task={task} courses={allCourses} />)}
                        </div>
                    </div>
                )}
                {filteredTasks.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-muted-foreground">No tasks match your filters.</p>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="flex-1 mt-6 flex gap-6 overflow-x-auto pb-4">
             {isLoading || coursesLoading ? <p>Loading board...</p> : (
              <>
                <BoardColumn title="To Do" tasks={todoTasks} status="todo" courses={allCourses} />
                <BoardColumn title="In Progress" tasks={inProgressTasks} status="in-progress" courses={allCourses} />
                <BoardColumn title="Done" tasks={doneTasks} status="done" courses={allCourses} />
              </>
            )}
          </div>
        )}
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
