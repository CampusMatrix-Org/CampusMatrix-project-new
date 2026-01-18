import { ExamList } from "@/components/exams/exam-list";

export default function ExamsPage() {
    return (
      <div>
        <h1 className="text-3xl font-bold mb-6">Exam Countdown</h1>
        <ExamList />
      </div>
    );
}
