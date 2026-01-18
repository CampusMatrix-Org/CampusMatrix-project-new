

import { Timestamp } from "firebase/firestore";

export type Course = {
  id: string;
  userId: string;
  name: string;
  color: string;
};

export type Task = {
  id: string;
  userId: string;
  title: string;
  dueDate: string; // Storing as ISO string
  courseId: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'done';
  completed: boolean;
  description?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  date: Date;
  type: 'task' | 'exam' | 'event';
  courseId: string;
  duration?: number; // duration in minutes
};

export type Note = {
  id: string;
  userId: string;
  title: string;
  content: string;
  courseId: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

export type Exam = {
  id: string;
  userId: string;
  name: string;
  courseId: string;
  date: string; // Storing as ISO string
};

export type Flashcard = {
    id: string;
    flashcardSetId: string;
    front: string;
    back: string;
}

export type FlashcardSet = {
    id:string;
    userId: string;
    name: string;
    description?: string;
    courseId: string;
    icon: string;
};

export type Folder = {
    id: string;
    name: string;
    fileCount: number;
}

export type RecentFile = {
    id: string;
    name: string;
    uploadedAt: string;
}

export type LibraryFile = {
    id: string;
    userId: string;
    name: string;
    url: string;
    storagePath: string;
    size: number;
    contentType: string;
    createdAt?: Timestamp | Date;
}

export type StudySession = {
    id: string;
    userId: string;
    startTime: string; // ISO string
    endTime: string; // ISO string
    focusTime: number; // in minutes
    breakTime: number; // in minutes
    courseId?: string;
    taskTitle?: string;
}

export type StudySessionCreationData = Omit<StudySession, 'id' | 'userId'>;

export type User = {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    semesterStartDate?: string;
    semesterEndDate?: string;
    dailyStudyHours?: number;
};
