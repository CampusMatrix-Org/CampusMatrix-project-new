"use client"

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell } from "recharts"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useStudySessions } from '@/hooks/useStudySessions';
import { useCourses } from '@/hooks/useCourses';
import { Skeleton } from '../ui/skeleton';

export function TimeSpentBySubject() {
  const { studySessions, isLoading: sessionsLoading } = useStudySessions();
  const { courses, isLoading: coursesLoading } = useCourses();

  const chartData = useMemo(() => {
    if (!studySessions || !courses) return [];
    
    const timeByCourse: Record<string, number> = {};

    studySessions.forEach(session => {
        if (session.courseId) {
            if (!timeByCourse[session.courseId]) {
                timeByCourse[session.courseId] = 0;
            }
            timeByCourse[session.courseId] += session.focusTime / 60; // convert to hours
        }
    });

    return courses.map(course => ({
        subject: course.name,
        time: Math.round((timeByCourse[course.id] || 0) * 100) / 100, // round to 2 decimal places
        fill: course.color,
    })).filter(d => d.time > 0);

  }, [studySessions, courses]);

  const isLoading = sessionsLoading || coursesLoading;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Time Spent Studying by Subject (hours)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : chartData.length > 0 ? (
          <ChartContainer config={{}} className="h-64">
            <BarChart accessibilityLayer data={chartData} margin={{ top: 20 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="subject"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <YAxis hide={true} domain={[0, 'dataMax + 2']}/>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Bar dataKey="time" radius={8}>
                 {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
             <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-lg font-semibold">No study sessions recorded yet.</p>
                <p className="text-muted-foreground">Use the Pomodoro timer to track your focus time.</p>
            </div>
        )}
      </CardContent>
    </Card>
  )
}
