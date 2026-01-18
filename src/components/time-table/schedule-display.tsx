
'use client';
import React from 'react';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useCourses } from '@/hooks/useCourses';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Info, BookOpen, Coffee } from 'lucide-react';
import Link from 'next/link';
import { eachDayOfInterval, startOfWeek, endOfWeek, format, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

export function ScheduleDisplay() {
    const { userProfile, isLoading: profileLoading } = useUserProfile();
    const { courses, isLoading: coursesLoading } = useCourses();

    const isLoading = profileLoading || coursesLoading;

    const { dailyStudyHours } = userProfile || {};
    const numberOfSubjects = courses?.length || 0;

    const hasRequiredSettings = dailyStudyHours && numberOfSubjects > 0;

    const hoursPerSubjectPerWeek = hasRequiredSettings ? (dailyStudyHours * 7) / numberOfSubjects : 0;
    const hoursPerSubjectPerDay = hasRequiredSettings ? dailyStudyHours / numberOfSubjects : 0;

    const weekDays = eachDayOfInterval({ 
        start: startOfWeek(new Date(), { weekStartsOn: 1 }), 
        end: endOfWeek(new Date(), { weekStartsOn: 1 }) 
    });

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-64" />)}
                </div>
            </div>
        );
    }
    
    if (!dailyStudyHours || !courses || courses.length === 0) {
        return (
             <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Complete Your Settings to Generate a Time Table</AlertTitle>
                <AlertDescription>
                    To create your schedule, please make sure you have:
                    <ul className="list-disc pl-5 mt-2">
                        <li>Set your "Daily Available Study Time" in your <Link href="/profile" className="font-bold underline">profile</Link>.</li>
                         <li>Added your courses in the <Link href="/tasks" className="font-bold underline">tasks page</Link> (via Manage Courses).</li>
                    </ul>
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Your Weekly Study Plan</CardTitle>
                    <CardDescription>
                        Based on your settings, you should study approximately <span className="font-bold text-primary">{hoursPerSubjectPerWeek.toFixed(1)} hours</span> per subject this week.
                    </CardDescription>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {weekDays.map((day, dayIndex) => (
                    <Card key={day.toString()} className={cn(isToday(day) && 'border-2 border-primary')}>
                        <CardHeader>
                            <CardTitle>{format(day, 'EEEE')}</CardTitle>
                            <CardDescription>{format(day, 'MMMM d')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {(courses || []).map((course, subjectIndex) => {
                                const subjectOrderIndex = (dayIndex + subjectIndex) % courses.length;
                                const currentSubject = courses[subjectOrderIndex];
                                return (
                                    <div key={currentSubject.id} className="flex items-center gap-3 p-3 rounded-md" style={{backgroundColor: `${currentSubject.color}20`}}>
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white" style={{color: currentSubject.color}}>
                                            <BookOpen className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold">{currentSubject.name}</p>
                                            <p className="text-sm text-muted-foreground">{hoursPerSubjectPerDay.toFixed(1)} hours</p>
                                        </div>
                                    </div>
                                )
                            })}
                             <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background">
                                    <Coffee className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-semibold">Relax Time</p>
                                    <p className="text-sm text-muted-foreground">{Math.max(0, 24 - 8 - dailyStudyHours).toFixed(1)} hours</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
