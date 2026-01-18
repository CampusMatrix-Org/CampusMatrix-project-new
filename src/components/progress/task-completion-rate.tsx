"use client"

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Check } from "lucide-react"
import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
} from "recharts"
import { useTasks } from '@/hooks/useTasks';
import { Skeleton } from '../ui/skeleton';

export function TaskCompletionRate() {
  const { tasks, isLoading } = useTasks();

  const chartData = useMemo(() => {
    if (!tasks) return [{ name: 'completed', value: 0, fill: "hsl(var(--primary))" }];
    const completedTasks = tasks.filter(t => t.completed).length;
    const rate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
    return [{ name: 'completed', value: rate, fill: "hsl(var(--primary))" }];
  }, [tasks]);
  
  const completionRate = chartData[0].value;

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between pb-2">
        <CardTitle>Task Completion Rate</CardTitle>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="h-5 w-5" />
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {isLoading ? (
            <div className="flex items-center justify-center h-full">
                 <Skeleton className="h-40 w-40 rounded-full" />
            </div>
        ) : (
            <ChartContainer
              config={{}}
              className="mx-auto aspect-square h-full max-h-[250px]"
            >
              <RadialBarChart
                data={chartData}
                startAngle={90}
                endAngle={-270}
                innerRadius="70%"
                outerRadius="100%"
                barSize={24}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  dataKey="value"
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  dataKey="value"
                  angleAxisId={0}
                  cornerRadius={12}
                  background={{ fill: 'hsl(var(--muted))' }}
                />
                <g>
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-foreground text-5xl font-bold"
                  >
                    {completionRate}%
                  </text>
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-muted-foreground text-sm"
                    dy="24"
                  >
                    Completed
                  </text>
                </g>
              </RadialBarChart>
            </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
