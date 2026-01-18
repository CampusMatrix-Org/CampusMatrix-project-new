
'use client';

import {
  collection,
  addDoc,
  updateDoc,
  doc,
  deleteDoc,
  Firestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Task, Course, StudySession, FlashcardSet, Flashcard, LibraryFile, Exam } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// A type for the data needed to create a task, excluding server-generated fields
type TaskCreationData = Omit<Task, 'id' | 'completed' | 'userId'>;
type CourseCreationData = Omit<Course, 'id' | 'userId' | 'color'>;
type StudySessionCreationData = Omit<StudySession, 'id' | 'userId'>;
type FlashcardSetCreationData = Omit<FlashcardSet, 'id' | 'userId'>;
type FlashcardCreationData = Omit<Flashcard, 'id'>;
type FlashcardUpdateData = Partial<Omit<Flashcard, 'id' | 'flashcardSetId'>>;
type ExamCreationData = Omit<Exam, 'id' | 'userId'>;
type ExamUpdateData = Partial<ExamCreationData>;
export type UserUpdateData = {
    firstName?: string;
    lastName?: string;
    semesterStartDate?: string;
    semesterEndDate?: string;
    dailyStudyHours?: number;
};


/**
 * Adds a new course for a specific user to Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user creating the course.
 * @param courseData - The data for the new course.
 */
export function addCourse(
  firestore: Firestore,
  userId: string,
  courseData: CourseCreationData
) {
  const coursesCollection = collection(firestore, `users/${userId}/courses`);
  
  // Simple hashing function to get a color from the course name
  const stringToColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
      let value = (hash >> (i * 8)) & 0xFF;
      color += ('00' + value.toString(16)).substr(-2);
    }
    return color;
  }

  const newCourse = {
    ...courseData,
    userId,
    color: stringToColor(courseData.name)
  };

  addDoc(coursesCollection, newCourse).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: coursesCollection.path,
        operation: 'create',
        requestResourceData: newCourse,
      })
    );
  });
}


/**
 * Adds a new task for a specific user to Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user creating the task.
 * @param taskData - The data for the new task.
 */
export function addTask(
  firestore: Firestore,
  userId: string,
  taskData: TaskCreationData
) {
  const tasksCollection = collection(firestore, `users/${userId}/tasks`);
  const newTask = {
    ...taskData,
    userId,
    completed: false,
  };

  addDoc(tasksCollection, newTask).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: tasksCollection.path,
        operation: 'create',
        requestResourceData: newTask,
      })
    );
  });
}

/**
 * Updates the status of a specific task.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user who owns the task.
 * @param taskId - The ID of the task to update.
 * @param status - The new status for the task.
 */
export function updateTaskStatus(
  firestore: Firestore,
  userId: string,
  taskId: string,
  status: Task['status']
) {
  const taskRef = doc(firestore, `users/${userId}/tasks`, taskId);
  const updateData = { status };
  
  updateDoc(taskRef, updateData).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: taskRef.path,
        operation: 'update',
        requestResourceData: updateData,
      })
    );
  });
}

/**
 * Updates the completion state of a specific task.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user who owns the task.
 * @param taskId - The ID of the task to update.
 * @param completed - The new completion state.
 */
export function updateTaskCompletion(
  firestore: Firestore,
  userId: string,
  taskId: string,
  completed: boolean
) {
    const taskRef = doc(firestore, `users/${userId}/tasks`, taskId);
    const updateData = { completed, ...(completed && {status: 'done'}) };
    
    updateDoc(taskRef, updateData).catch((error) => {
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: taskRef.path,
                operation: 'update',
                requestResourceData: updateData,
            })
        );
    });
}

/**
 * Adds a new study session for a specific user to Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user creating the session.
 * @param sessionData - The data for the new study session.
 */
export function addStudySession(
  firestore: Firestore,
  userId: string,
  sessionData: StudySessionCreationData
) {
  const sessionsCollection = collection(firestore, `users/${userId}/studySessions`);
  const newSession = {
    ...sessionData,
    userId,
  };

  addDoc(sessionsCollection, newSession).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: sessionsCollection.path,
        operation: 'create',
        requestResourceData: newSession,
      })
    );
  });
}

/**
 * Adds a new flashcard set for a specific user.
 * @param firestore - The Firestore instance.
 * @param userId - The user's ID.
 * @param setData - The data for the new flashcard set.
 */
export function addFlashcardSet(
  firestore: Firestore,
  userId: string,
  setData: FlashcardSetCreationData
) {
  const setsCollection = collection(firestore, `users/${userId}/flashcardSets`);
  const newSet = { ...setData, userId };

  const promise = addDoc(setsCollection, newSet).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: setsCollection.path,
        operation: 'create',
        requestResourceData: newSet,
      })
    );
  });
  return promise;
}

/**
 * Adds a new flashcard to a specific flashcard set.
 * @param firestore - The Firestore instance.
 * @param userId - The user's ID.
 * @param setId - The ID of the flashcard set.
 * @param cardData - The data for the new flashcard.
 */
export function addFlashcard(
  firestore: Firestore,
  userId: string,
  setId: string,
  cardData: FlashcardCreationData
) {
  const cardsCollection = collection(firestore, `users/${userId}/flashcardSets/${setId}/flashcards`);
  
  addDoc(cardsCollection, cardData).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: cardsCollection.path,
        operation: 'create',
        requestResourceData: cardData,
      })
    );
  });
}

/**
 * Updates a flashcard in a specific flashcard set.
 * @param firestore The Firestore instance.
 * @param userId The user's ID.
 * @param setId The ID of the flashcard set.
 * @param cardId The ID of the flashcard to update.
 * @param cardData The data to update on the flashcard.
 */
export function updateFlashcard(
  firestore: Firestore,
  userId: string,
  setId: string,
  cardId: string,
  cardData: FlashcardUpdateData
) {
  const cardRef = doc(firestore, `users/${userId}/flashcardSets/${setId}/flashcards`, cardId);
  updateDoc(cardRef, cardData).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: cardRef.path,
        operation: 'update',
        requestResourceData: cardData,
      })
    );
  });
}

/**
 * Deletes a flashcard from a specific flashcard set.
 * @param firestore The Firestore instance.
 * @param userId The user's ID.
 * @param setId The ID of the flashcard set.
 * @param cardId The ID of the flashcard to delete.
 */
export function deleteFlashcard(
  firestore: Firestore,
  userId: string,
  setId: string,
  cardId: string
) {
  const cardRef = doc(firestore, `users/${userId}/flashcardSets/${setId}/flashcards`, cardId);
  deleteDoc(cardRef).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: cardRef.path,
        operation: 'delete',
      })
    );
  });
}

/**
 * Adds a new exam for a specific user to Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user creating the exam.
 * @param examData - The data for the new exam.
 */
export function addExam(
  firestore: Firestore,
  userId: string,
  examData: ExamCreationData
) {
  const examsCollection = collection(firestore, `users/${userId}/exams`);
  const newExam = {
    ...examData,
    userId,
  };

  addDoc(examsCollection, newExam).catch((error) => {
    errorEmitter.emit(
      'permission-error',
      new FirestorePermissionError({
        path: examsCollection.path,
        operation: 'create',
        requestResourceData: newExam,
      })
    );
  });
}

/**
 * Updates an exam for a specific user in Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user who owns the exam.
 * @param examId - The ID of the exam to update.
 * @param examData - The data to update.
 */
export function updateExam(
    firestore: Firestore,
    userId: string,
    examId: string,
    examData: ExamUpdateData
) {
    const examRef = doc(firestore, `users/${userId}/exams`, examId);
    updateDoc(examRef, examData).catch((error) => {
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: examRef.path,
                operation: 'update',
                requestResourceData: examData,
            })
        );
    });
}

/**
 * Deletes an exam for a specific user from Firestore.
 * @param firestore - The Firestore instance.
 * @param userId - The ID of the user who owns the exam.
 * @param examId - The ID of the exam to delete.
 */
export function deleteExam(
    firestore: Firestore,
    userId: string,
    examId: string
) {
    const examRef = doc(firestore, `users/${userId}/exams`, examId);
    deleteDoc(examRef).catch((error) => {
        errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: examRef.path,
                operation: 'delete',
            })
        );
    });
}


/**
 * Updates a user's profile data in Firestore.
 * @param firestore The Firestore instance.
 * @param userId The ID of the user to update.
 * @param userData The user data to update.
 */
export function updateUser(
    firestore: Firestore,
    userId: string,
    userData: UserUpdateData
) {
    const userRef = doc(firestore, 'users', userId);
    // Use setDoc with merge: true to create the doc if it doesn't exist, or update it if it does.
    return setDoc(userRef, userData, { merge: true }).catch((error) => {
         errorEmitter.emit(
            'permission-error',
            new FirestorePermissionError({
                path: userRef.path,
                operation: 'update',
                requestResourceData: userData,
            })
        );
        // Re-throw the error to be caught by the calling function
        throw error;
    });
}
