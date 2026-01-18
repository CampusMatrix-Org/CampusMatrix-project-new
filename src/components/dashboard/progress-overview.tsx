'use client';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Cell } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { RadialBarChart, RadialBar, PolarAngleAxis } from 'recharts';
import { useTasks } from '@/hooks/useTasks';
import { useStudySessions } from '@/hooks/useStudySessions';
import { isThisWeek, format, eachDayOfInterval, startOfWeek } from 'date-fns';
import { Skeleton } from '../ui/skeleton';

export function ProgressOverview() {
  const { tasks, isLoading: tasksLoading } = useTasks();
  const { studySessions, isLoading: sessionsLoading } = useStudySessions();
  const today = format(new Date(), 'E');

  const taskCompletionRate = useMemo(() => {
    if (!tasks || tasks.length === 0) return 0;
    const completedTasks = tasks.filter(t => t.completed).length;
    return Math.round((completedTasks / tasks.length) * 100);
  }, [tasks]);

  const weeklyData = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: new Date() });
    
    const initialData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => ({ day, hours: 0 }));

    if (!studySessions) return initialData;
    
    studySessions.forEach(session => {
        const sessionDate = new Date(session.startTime);
        if (isThisWeek(sessionDate, { weekStartsOn: 1 })) {
            const dayOfWeek = format(sessionDate, 'E');
            const dayIndex = initialData.findIndex(d => d.day === dayOfWeek);
            if (dayIndex > -1) {
                initialData[dayIndex].hours += session.focusTime / 60;
            }
        }
    });

    return initialData.map(d => ({ ...d, hours: Math.round(d.hours * 100) / 100 }));
  }, [studySessions]);
  
  const goalData = [{ name: 'completed', value: taskCompletionRate, fill: 'hsl(var(--primary))' }];
  const isLoading = tasksLoading || sessionsLoading;


  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Progress Overview</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col md:flex-row items-center gap-8">
        {isLoading ? (
            <Skeleton className="h-32 w-32 rounded-full" />
        ) : (
            <div className="relative h-32 w-32 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                    innerRadius="80%"
                    outerRadius="100%"
                    data={goalData}
                    startAngle={90}
                    endAngle={-270}
                    >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background={{ fill: 'hsl(var(--muted))' }} dataKey="value" cornerRadius={10} />
                    </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold">{taskCompletionRate}%</span>
                    <span className="text-sm text-muted-foreground">GOAL</span>
                </div>
            </div>
        )}
        <div className="flex-1 w-full">
            <p className="text-sm text-muted-foreground text-center mb-2">Study Hours This Week</p>
             {isLoading ? (
                <Skeleton className="h-32 w-full" />
            ) : (
                <ChartContainer config={{}} className="h-32 w-full">
                <BarChart accessibilityLayer data={weeklyData} margin={{ top: 0, right: 0, left: 0, bottom: -10 }}>
                    <XAxis
                    dataKey="day"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    />
                    <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                        {weeklyData.map((entry) => (
                            <Cell key={`cell-${entry.day}`} fill={entry.day === today ? 'hsl(var(--primary))' : 'hsl(var(--muted))'} />
                        ))}
                    </Bar>
                </BarChart>
                </ChartContainer>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
