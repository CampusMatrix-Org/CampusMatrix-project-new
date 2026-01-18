import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Timer, LayoutGrid, Library, CalendarClock } from 'lucide-react';

const studyTools = [
  {
    title: 'Pomodoro Timer',
    description: 'Focused Study Sessions',
    icon: Timer,
    href: '/study-tools/pomodoro',
  },
  {
    title: 'Flashcards',
    description: 'Create & Review Decks',
    icon: LayoutGrid,
    href: '/study-tools/flashcards',
  },
  {
    title: 'Personal Library',
    description: 'Organize Your Materials',
    icon: Library,
    href: '/study-tools/library',
  },
  {
    title: 'Exam Countdown',
    description: 'Visualize Deadlines & Study',
    icon: CalendarClock,
    href: '/study-tools/exams',
  },
];

export default function StudyToolsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Study Tools</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {studyTools.map(tool => (
          <Card key={tool.title} className="flex flex-col">
            <CardHeader className="flex-1">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <tool.icon className="h-6 w-6" />
              </div>
              <CardTitle>{tool.title}</CardTitle>
              <CardDescription>{tool.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={tool.href} className="w-full">
                <Button className="w-full">Launch</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
