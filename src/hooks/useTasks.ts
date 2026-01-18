'use client';

import { useMemo } from 'react';
import { collection, query, orderBy, Firestore } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { Task } from '@/lib/types';

export function useTasks() {
  const { user } = useUser();
  const firestore = useFirestore();

  const tasksQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/tasks`),
      orderBy('dueDate', 'asc')
    );
  }, [user, firestore]);

  const { data: tasks, isLoading, error } = useCollection<Task>(tasksQuery);

  return { tasks, isLoading, error };
}

    