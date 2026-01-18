import { ScheduleDisplay } from '@/components/time-table/schedule-display';

export default function TimeTablePage() {
  return (
    <div className="space-y-6">
        <h1 className="text-3xl font-bold">Weekly Time Table</h1>
        <ScheduleDisplay />
    </div>
  );
}
