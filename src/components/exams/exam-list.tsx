"use client";

import React, { useState, useEffect } from 'react';
import { useCourses } from '@/hooks/useCourses';
import { Exam } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Button, buttonVariants } from '../ui/button';
import { Calendar, PlusCircle, MoreVertical, AlertTriangle } from 'lucide-react';
import { format, isPast, differenceInDays } from 'date-fns';
import { useExams } from '@/hooks/useExams';
import { AddExamDialog } from './add-exam-dialog';
import { useUser, useFirestore } from '@/firebase';
import { addExam, updateExam, deleteExam } from '@/lib/firestore-actions';
import { Skeleton } from '../ui/skeleton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function calculateCountdown(endDate: Date): Countdown {
  const now = new Date();
  const totalSeconds = Math.floor((endDate.getTime() - now.getTime()) / 1000);

  if (totalSeconds <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(totalSeconds / (3600 * 24));
  const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}


function CountdownUnit({ value, unit }: { value: number; unit: string }) {
    return (
        <div className="flex flex-col items-center">
            <span className="text-4xl lg:text-5xl font-bold tabular-nums">{String(value).padStart(2, '0')}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-widest">{unit}</span>
        </div>
    );
}

function ExamCard({ exam, onEdit, onDelete }: { exam: Exam, onEdit: () => void, onDelete: () => void }) {
  const [countdown, setCountdown] = useState<Countdown | null>(null);
  const { courses } = useCourses();
  const { toast } = useToast();
  const course = courses?.find(c => c.id === exam.courseId);
  const isOverdue = isPast(new Date(exam.date));

  useEffect(() => {
    if (isOverdue) return;
    
    setCountdown(calculateCountdown(new Date(exam.date)));

    const timer = setInterval(() => {
      setCountdown(calculateCountdown(new Date(exam.date)));
    }, 1000);
    return () => clearInterval(timer);
  }, [exam.date, isOverdue]);

  const handleGenerateClick = () => {
    toast({
        title: "Coming Soon!",
        description: "Auto-generating study plans is a planned feature.",
    });
  };

  return (
    <Card className={cn(isOverdue && "border-destructive/50")}>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
            <CardTitle>{exam.name}</CardTitle>
            <CardDescription>{course?.name}</CardDescription>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreVertical className="h-5 w-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>Edit</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onDelete} className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="grid grid-cols-4 gap-4 text-center">
        {isOverdue ? (
            <div className="col-span-4 flex items-center justify-center gap-2 text-destructive p-6 bg-destructive/10 rounded-md">
                <AlertTriangle className="h-8 w-8" />
                <p className="text-xl font-bold">Exam Overdue</p>
            </div>
        ) : countdown ? (
          <>
            <CountdownUnit value={countdown.days} unit="Days" />
            <CountdownUnit value={countdown.hours} unit="Hours" />
            <CountdownUnit value={countdown.minutes} unit="Minutes" />
            <CountdownUnit value={countdown.seconds} unit="Seconds" />
          </>
        ) : (
          <div className="col-span-4 h-[78px] animate-pulse bg-muted rounded-md" />
        )}
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
         <div className="text-sm text-muted-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(exam.date), 'PPP \'at\' p')}</span>
         </div>
         <div className="flex-1" />
         <Button variant="outline" onClick={handleGenerateClick}>Auto-generate Study Plan</Button>
      </CardFooter>
    </Card>
  );
}

export function ExamList() {
    const { exams, isLoading } = useExams();
    const { user } = useUser();
    const firestore = useFirestore();
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedExam, setSelectedExam] = useState<Exam | undefined>(undefined);
    const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (!isLoading && exams) {
            const notifiedExams = new Set(JSON.parse(localStorage.getItem('notifiedExams') || '[]'));

            exams.forEach(exam => {
                const daysLeft = differenceInDays(new Date(exam.date), new Date());
                const isOver = isPast(new Date(exam.date));

                if (!notifiedExams.has(exam.id)) {
                    if (isOver) {
                        toast({ title: `Exam Overdue: ${exam.name}`, description: `This exam was on ${format(new Date(exam.date), 'PPP')}.`});
                        notifiedExams.add(exam.id);
                    } else if (daysLeft <= 1 && daysLeft >= 0) {
                        toast({ title: `Reminder: ${exam.name}`, description: `Your exam is tomorrow!`});
                        notifiedExams.add(exam.id);
                    } else if (daysLeft <= 2 && daysLeft > 1) {
                         toast({ title: `Reminder: ${exam.name}`, description: `Your exam is in 2 days.`});
                         notifiedExams.add(exam.id);
                    }
                }
            });
            localStorage.setItem('notifiedExams', JSON.stringify(Array.from(notifiedExams)));
        }
    }, [isLoading, exams, toast]);


    const handleSaveExam = (data: Omit<Exam, 'id' | 'userId'>) => {
        if (!user || !firestore) return;
        if (selectedExam) {
            updateExam(firestore, user.uid, selectedExam.id, data);
        } else {
            addExam(firestore, user.uid, data);
        }
        setOpenDialog(false);
        setSelectedExam(undefined);
    }

    const handleEdit = (exam: Exam) => {
        setSelectedExam(exam);
        setOpenDialog(true);
    };

    const handleDeleteRequest = (exam: Exam) => {
        setSelectedExam(exam);
        setDeleteAlertOpen(true);
    }
    
    const handleDeleteConfirm = () => {
        if (!user || !firestore || !selectedExam) return;
        deleteExam(firestore, user.uid, selectedExam.id);
        setDeleteAlertOpen(false);
        setSelectedExam(undefined);
    }
    
    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center">
                    <div className="flex-1" />
                    <Button size="sm" className="gap-1" onClick={() => { setSelectedExam(undefined); setOpenDialog(true); }}>
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Exam</span>
                    </Button>
                </div>
                <div className="space-y-4">
                    {isLoading ? (
                        Array.from({length: 2}).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-lg" />)
                    ) : exams && exams.length > 0 ? (
                        exams.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(exam => (
                            <ExamCard key={exam.id} exam={exam} onEdit={() => handleEdit(exam)} onDelete={() => handleDeleteRequest(exam)} />
                        ))
                    ) : (
                        <div className="text-center py-16 border-2 border-dashed rounded-lg">
                            <h3 className="mt-2 text-lg font-semibold">No exams scheduled</h3>
                            <p className="mt-1 text-sm text-muted-foreground">Add your upcoming exams to start the countdown.</p>
                        </div>
                    )}
                </div>
                <AddExamDialog open={openDialog} onOpenChange={setOpenDialog} onSave={handleSaveExam} exam={selectedExam} />
            </div>
            <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the exam "{selectedExam?.name}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setSelectedExam(undefined)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteConfirm} className={buttonVariants({variant: 'destructive'})}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
