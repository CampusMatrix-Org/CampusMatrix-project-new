"use client";
import React, { useEffect } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "../ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "../ui/calendar";
import { Exam } from "@/lib/types";
import { useCourses } from '@/hooks/useCourses';

const formSchema = z.object({
  name: z.string().min(2, "Exam name must be at least 2 characters."),
  courseId: z.string().nonempty("Please select a course."),
  date: z.date({ required_error: "An exam date is required." }),
  time: z.string({ required_error: "An exam time is required." }),
});

type ExamFormValues = z.infer<typeof formSchema>;

interface AddExamDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (data: Omit<Exam, 'id' | 'userId'>) => void;
    exam?: Exam;
}

export function AddExamDialog({ open, onOpenChange, onSave, exam }: AddExamDialogProps) {
  const { courses, isLoading: coursesLoading } = useCourses();

  const form = useForm<ExamFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      courseId: "",
      date: new Date(),
      time: format(new Date(), "HH:mm"),
    },
  });

  useEffect(() => {
    if (open) {
      if (exam) {
        const examDate = new Date(exam.date);
        form.reset({
          name: exam.name,
          courseId: exam.courseId,
          date: examDate,
          time: format(examDate, "HH:mm"),
        });
      } else {
        const now = new Date();
        form.reset({
            name: "",
            courseId: "",
            date: now,
            time: format(now, "HH:mm"),
        });
      }
    }
  }, [form, open, exam]);


  function onSubmit(data: ExamFormValues) {
    const [hours, minutes] = data.time.split(':').map(Number);
    const combinedDate = new Date(data.date);
    combinedDate.setHours(hours, minutes, 0, 0);

    onSave({
      name: data.name,
      courseId: data.courseId,
      date: combinedDate.toISOString(),
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{exam ? 'Edit Exam' : 'Add New Exam'}</DialogTitle>
          <DialogDescription>
            {exam ? 'Update the details for your exam.' : 'Schedule a new exam and add it to your countdown list.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Exam Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Final Exam" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="courseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger disabled={coursesLoading}>
                        <SelectValue placeholder={coursesLoading ? "Loading..." : "Select a course"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {courses && courses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Exam Date</FormLabel>
                    <Popover modal={true}>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP")
                            ) : (
                                <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Exam Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
                <Button type="submit">{exam ? 'Save Changes' : 'Add Exam'}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
