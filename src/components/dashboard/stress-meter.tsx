"use client";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useTasks } from "@/hooks/useTasks";
import { useExams } from "@/hooks/useExams";
import { differenceInDays } from "date-fns";
import { Skeleton } from "../ui/skeleton";

const Smile = () => <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>;
const Meh = () => <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="14" x2="16" y2="14"></line><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>;
const Frown = () => <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M16 16s-1.5-2-4-2-4 2-4 2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>;


export function StressMeter() {
  const [stressLevel, setStressLevel] = useState([50]);
  const { tasks, isLoading: tasksLoading } = useTasks();
  const { exams, isLoading: examsLoading } = useExams();

  useEffect(() => {
    if (tasksLoading || examsLoading) return;

    let score = 0; // Baseline stress

    // Task-based stress
    if (tasks) {
      const today = new Date();
      // Filter for incomplete tasks
      const incompleteTasks = tasks.filter(t => !t.completed);
      
      incompleteTasks.forEach(task => {
        const dueDate = new Date(task.dueDate);
        const daysUntil = differenceInDays(dueDate, today);

        let taskScore = 0;
        // Overdue tasks add significant stress
        if (daysUntil < 0) {
          taskScore = 8;
        } 
        // Tasks due imminently
        else if (daysUntil <= 2) {
          taskScore = 5;
        }
        // Tasks due within a week
        else if (daysUntil <= 7) {
          taskScore = 2;
        }
        // Tasks further out add minimal stress
        else {
            taskScore = 0.5;
        }

        // Higher priority tasks have a multiplier effect on stress
        if (task.priority === 'high') {
          taskScore *= 2;
        }
        if (task.priority === 'medium') {
          taskScore *= 1.5;
        }

        score += taskScore;
      });
    }

    // Exam-based stress
    if (exams) {
        const today = new Date();
        // Filter for exams that are upcoming
        const upcomingExams = exams.filter(exam => differenceInDays(new Date(exam.date), today) >= 0);

        upcomingExams.forEach(exam => {
          const daysUntil = differenceInDays(new Date(exam.date), today);

          if (daysUntil <= 3) {
            score += 25; // High stress for exam in the next 3 days
          } else if (daysUntil <= 7) {
            score += 15; // Moderate stress for exam within a week
          } else if (daysUntil <= 14) {
            score += 7; // Lower stress for exam within two weeks
          }
        });
    }

    // Normalize the score to be within the 0-100 range for the slider
    const finalScore = Math.min(100, Math.max(0, score));
    setStressLevel([finalScore]);

  }, [tasks, tasksLoading, exams, examsLoading]);

  const getStressLabel = (level: number) => {
    if (level > 75) return "Overwhelmed";
    if (level > 40) return "Busy";
    return "Manageable";
  };
  
  const getIconColor = (level: number, iconType: 'smile' | 'meh' | 'frown') => {
    if (iconType === 'smile' && level <= 40) return 'text-primary';
    if (iconType === 'meh' && level > 40 && level <= 75) return 'text-primary';
    if (iconType === 'frown' && level > 75) return 'text-primary';
    return 'text-muted-foreground/50';
  }

  if (tasksLoading || examsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Stress Meter</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center h-32">
          <Skeleton className="w-full h-10 rounded-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Stress Meter</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col justify-center h-full pb-10">
        <div className="flex justify-between items-center mb-2 text-muted-foreground">
           <span className={getIconColor(stressLevel[0], 'smile')}><Smile /></span>
           <span className={getIconColor(stressLevel[0], 'meh')}><Meh /></span>
           <span className={getIconColor(stressLevel[0], 'frown')}><Frown /></span>
        </div>
        <Slider
          defaultValue={[50]}
          max={100}
          step={1}
          value={stressLevel}
          disabled
        />
        <p
          className="text-sm font-medium text-center mt-2"
        >
          {getStressLabel(stressLevel[0])}
        </p>
      </CardContent>
    </Card>
  );
}
