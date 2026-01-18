
"use client";

import React, { Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Play, Pause, RotateCcw, Coffee, Award, Book } from 'lucide-react';
import { Progress } from '../ui/progress';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { useSearchParams } from 'next/navigation';
import { usePomodoro } from '@/context/PomodoroContext';

function PomodoroTimer() {
  const searchParams = useSearchParams();
  const taskName = searchParams.get('task');
  const courseId = searchParams.get('courseId');

  const {
    timeRemaining,
    sessionType,
    isActive,
    durations,
    completedSessions,
    toggleTimer,
    resetTimer,
    selectSession,
    handleDurationChange,
    formatTime,
  } = usePomodoro();

  const currentDurationInSeconds = durations[sessionType] * 60;
  const progress = (1 - timeRemaining / currentDurationInSeconds) * 100;
  
  const sessionLabels: Record<typeof sessionType, string> = {
    work: 'Focus Session',
    shortBreak: 'Short Break',
    longBreak: 'Long Break',
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Card className="flex flex-col items-center justify-center p-8">
            {taskName && (
                <CardHeader className='items-center'>
                    <CardTitle className="flex items-center gap-2"><Book /> Focusing on:</CardTitle>
                    <CardDescription className="text-center">{taskName}</CardDescription>
                </CardHeader>
            )}
            <div className="space-y-2 text-center mb-8">
                <div className="flex items-center justify-center gap-2">
                    <Button variant={sessionType === 'work' ? 'default' : 'secondary'} onClick={() => selectSession('work')}>Focus</Button>
                    <Button variant={sessionType === 'shortBreak' ? 'default' : 'secondary'} onClick={() => selectSession('shortBreak')}>Short Break</Button>
                    <Button variant={sessionType === 'longBreak' ? 'default' : 'secondary'} onClick={() => selectSession('longBreak')}>Long Break</Button>
                </div>
            </div>
            
            <div className="relative w-64 h-64 flex items-center justify-center">
                 <Progress value={progress} className="absolute w-full h-full rounded-full" style={{'--primary': 'hsl(var(--accent))'} as React.CSSProperties}/>
                 <div className="absolute w-[90%] h-[90%] rounded-full bg-background" />
                 <div className="z-10 text-center">
                    <p className="text-6xl font-bold font-mono tabular-nums">{formatTime(timeRemaining)}</p>
                    <p className="text-muted-foreground">{sessionLabels[sessionType]}</p>
                 </div>
            </div>
            
            <div className="flex items-center gap-4 mt-8">
                <Button size="lg" className="w-32" onClick={() => toggleTimer({ courseId, taskName })} disabled={timeRemaining === 0}>
                    {isActive ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
                    {isActive ? 'Pause' : 'Start'}
                </Button>
                <Button size="icon" variant="outline" onClick={resetTimer}>
                    <RotateCcw className="h-5 w-5" />
                </Button>
            </div>
        </Card>
        <div className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>Settings</CardTitle>
                    <CardDescription>Adjust your session durations (in minutes).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="work-duration">Focus</Label>
                            <Input id="work-duration" type="number" value={durations.work} onChange={(e) => handleDurationChange('work', e.target.value)} min="1" />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="short-break-duration">Short Break</Label>
                            <Input id="short-break-duration" type="number" value={durations.shortBreak} onChange={(e) => handleDurationChange('shortBreak', e.target.value)} min="1" />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="long-break-duration">Long Break</Label>
                            <Input id="long-break-duration" type="number" value={durations.longBreak} onChange={(e) => handleDurationChange('longBreak', e.target.value)} min="1" />
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Award /> Focus Analytics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <p className="font-medium">Completed Sessions Today</p>
                        <p className="text-2xl font-bold">{completedSessions}</p>
                    </div>
                     <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <p className="font-medium">Total Focus Time Today</p>
                        <p className="text-2xl font-bold">{Math.floor(completedSessions * durations.work)} <span className="text-sm font-normal text-muted-foreground">min</span></p>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Coffee /> Pro Tips</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground space-y-2">
                    <p>&bull; During focus sessions, eliminate all distractions.</p>
                    <p>&bull; Use break times to stretch, get water, or rest your eyes.</p>
                    <p>&bull; Every 4 sessions, take a longer break (15-30 minutes).</p>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}

export function PomodoroTimerWrapper() {
    return (
        <Suspense fallback={<div>Loading timer...</div>}>
            <PomodoroTimer />
        </Suspense>
    );
}
