'use client';

import { useMemo } from 'react';
import { collection, query, orderBy, Firestore } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { Course } from '@/lib/types';

export function useCourses() {
  const { user } = useUser();
  const firestore = useFirestore();

  const coursesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/courses`),
      orderBy('name', 'asc')
    );
  }, [user, firestore]);

  const { data: courses, isLoading, error } = useCollection<Course>(coursesQuery);

  return { courses, isLoading, error };
}

    