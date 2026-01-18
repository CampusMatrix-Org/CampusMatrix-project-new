
import type { Course, Task, Note, Exam, FlashcardSet, Flashcard } from './types';

export const courses: Course[] = [];

// This is now just initial placeholder data and will be replaced by Firestore data.
export const tasks: Task[] = [];

// This is now just initial placeholder data and will be replaced by Firestore data.
export const exams: Exam[] = [];

export const notes: Note[] = [
    {
        id: 'n1',
        title: 'Lecture 1: Intro to Algorithms',
        content: 'Big O notation is crucial for analyzing algorithm efficiency. It describes the upper bound of the time complexity.\n\nKey Notations:\n- O(1): Constant time\n- O(log n): Logarithmic time\n- O(n): Linear time\n- O(n log n): Log-linear time\n- O(n^2): Quadratic time',
        courseId: 'cs101',
        tags: ['algorithms', 'big-o', 'complexity'],
        createdAt: new Date(new Date().setDate(new Date().getDate() - 5)),
        updatedAt: new Date(new Date().setDate(new Date().getDate() - 5)),
        userId: 'dev-user',
    },
    {
        id: 'n2',
        title: 'Chapter 2: Derivatives',
        content: "The limit definition of a derivative is f'(x) = lim h->0 (f(x+h) - f(x))/h. \n\nImportant Rules:\n1. **Power Rule**: d/dx(x^n) = nx^(n-1)\n2. **Product Rule**: (fg)' = f'g + fg'\n3. **Quotient Rule**: (f/g)' = (f'g - fg')/g^2",
        courseId: 'ma202',
        tags: ['calculus', 'derivatives', 'rules'],
        createdAt: new Date(new Date().setDate(new Date().getDate() - 3)),
        updatedAt: new Date(new Date().setDate(new Date().getDate() - 2)),
        userId: 'dev-user',
    },
    {
        id: 'n3',
        title: 'Heisenberg\'s Uncertainty Principle',
        content: "The uncertainty principle states that it is impossible to simultaneously know the exact position and momentum of a particle. The more precisely one is known, the less precisely the other can be known.\n\nΔx * Δp ≥ ħ/2",
        courseId: 'ph150',
        tags: ['quantum', 'physics', 'uncertainty'],
        createdAt: new Date(new Date().setDate(new Date().getDate() - 7)),
        updatedAt: new Date(new Date().setDate(new Date().getDate() - 6)),
        userId: 'dev-user',
    },
];

// This data is no longer used and will be removed.
export const flashcardSets: FlashcardSet[] = [];
export const flashcards: Flashcard[] = [];


export const folders = [
  { id: 'f1', name: 'Physics 101 - 2023', fileCount: 24 },
  { id: 'f2', name: 'History Seminar - Notes', fileCount: 8 },
];

export const recentFiles = [
  { id: 'rf1', name: 'Lecture 3 Slides.pdf', uploadedAt: 'Oct 25' },
  { id: 'rf2', name: 'Kant_Critque_Reading.pdf', uploadedAt: 'Oct 21' },
];

    
