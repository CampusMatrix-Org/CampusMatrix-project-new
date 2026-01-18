import { TimeSpentBySubject } from "@/components/progress/time-spent-by-subject";
import { TaskCompletionRate } from "@/components/progress/task-completion-rate";
import { WeeklyProductivityTrend } from "@/components/progress/weekly-productivity-trend";

export default function ProgressPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center">
                <h1 className="text-3xl font-bold">Progress & Analytics Dashboard</h1>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <TimeSpentBySubject />
                </div>
                <TaskCompletionRate />
            </div>
            <div>
                <WeeklyProductivityTrend />
            </div>
        </div>
    )
}
