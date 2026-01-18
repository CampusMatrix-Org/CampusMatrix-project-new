'use client';

import { useState } from 'react';
import { useCourses } from '@/hooks/useCourses';
import { useUser, useFirestore } from '@/firebase';
import { addCourse } from '@/lib/firestore-actions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { List, Plus } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface ManageCoursesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ManageCoursesDialog({ open, onOpenChange }: ManageCoursesDialogProps) {
  const { courses, isLoading } = useCourses();
  const { user } = useUser();
  const firestore = useFirestore();
  const [newCourseName, setNewCourseName] = useState('');

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCourseName.trim() && user && firestore) {
      addCourse(firestore, user.uid, { name: newCourseName });
      setNewCourseName('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Your Courses</DialogTitle>
          <DialogDescription>Add new courses to organize your tasks.</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <form onSubmit={handleAddCourse} className="flex gap-2">
            <Input
              placeholder="New course name..."
              value={newCourseName}
              onChange={(e) => setNewCourseName(e.target.value)}
            />
            <Button type="submit" size="icon">
              <Plus className="h-4 w-4" />
            </Button>
          </form>

          <ScrollArea className="h-64 mt-4">
            <div className="space-y-2 pr-4">
              {isLoading && <p>Loading courses...</p>}
              {courses && courses.map((course) => (
                <div key={course.id} className="flex items-center gap-3 rounded-md border p-3">
                   <div className="h-4 w-4 rounded-full" style={{ backgroundColor: course.color }} />
                   <p className="font-medium flex-1">{course.name}</p>
                </div>
              ))}
               {!isLoading && courses?.length === 0 && (
                <div className="text-center text-muted-foreground pt-10">
                    You haven't added any courses yet.
                </div>
               )}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

    