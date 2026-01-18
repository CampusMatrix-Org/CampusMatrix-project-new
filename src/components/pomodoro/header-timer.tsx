
'use client';

import { usePomodoro } from "@/context/PomodoroContext";
import { Timer, Pause, Play } from "lucide-react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export function HeaderTimer() {
    const { timeRemaining, isActive, toggleTimer, formatTime, sessionType } = usePomodoro();
    const router = useRouter();

    // Don't show the timer if it's at its starting point and not active, unless it's a break.
    if (timeRemaining === (sessionType === 'work' ? 25*60 : (sessionType === 'shortBreak' ? 5*60 : 15*60)) && !isActive && sessionType === 'work') {
        return null;
    }

    const sessionColor = sessionType === 'work' ? 'text-primary' : 'text-green-500';

    return (
        <div className="flex items-center gap-2 border rounded-full px-3 py-1 bg-muted/50">
            <Timer className={cn("h-5 w-5", sessionColor)} />
            <span className={cn("font-mono font-semibold", sessionColor)}>{formatTime(timeRemaining)}</span>
             <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toggleTimer()}>
                {isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
        </div>
    )
}
