"use client"

import { useMemo } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { eachDayOfInterval, format, startOfWeek, endOfWeek, isSameDay } from 'date-fns';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useTasks } from '@/hooks/useTasks';
import { Skeleton } from '../ui/skeleton';

const chartConfig = {
  tasks: {
    label: "Tasks Completed",
    color: "hsl(var(--primary))",
  },
}

export function WeeklyProductivityTrend() {
  const { tasks, isLoading } = useTasks();

  const chartData = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    if (!tasks) {
        return weekDays.map(day => ({
            day: format(day, 'E'),
            tasks: 0,
        }));
    }

    const completedTasks = tasks.filter(t => t.completed);

    return weekDays.map(day => ({
        day: format(day, 'E'),
        tasks: completedTasks.filter(task => isSameDay(new Date(task.dueDate), day)).length
    }));
  }, [tasks]);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Productivity Trend (Tasks Completed)</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
             <Skeleton className="h-72 w-full" />
        ) : (
            <ChartContainer config={chartConfig} className="h-72">
            <AreaChart
                accessibilityLayer
                data={chartData}
                margin={{
                left: 12,
                right: 12,
                }}
            >
                <CartesianGrid vertical={false} />
                <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                />
                <YAxis hide={true} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <defs>
                    <linearGradient id="fillGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
                <Area
                dataKey="tasks"
                type="natural"
                fill="url(#fillGradient)"
                fillOpacity={0.4}
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                stackId="a"
                />
            </AreaChart>
            </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
