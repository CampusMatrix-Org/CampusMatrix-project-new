'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { StudySession } from '@/lib/types';

export function useStudySessions() {
  const { user } = useUser();
  const firestore = useFirestore();

  const studySessionsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/studySessions`),
      orderBy('startTime', 'desc')
    );
  }, [user, firestore]);

  const { data: studySessions, isLoading, error } = useCollection<StudySession>(studySessionsQuery);

  return { studySessions, isLoading, error };
}
