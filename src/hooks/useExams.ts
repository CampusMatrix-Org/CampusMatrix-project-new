'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { Exam } from '@/lib/types';

export function useExams() {
  const { user } = useUser();
  const firestore = useFirestore();

  const examsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/exams`),
      orderBy('date', 'asc')
    );
  }, [user, firestore]);

  const { data: exams, isLoading, error } = useCollection<Exam>(examsQuery);

  return { exams, isLoading, error };
}
