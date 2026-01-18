
'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { FlashcardSet } from '@/lib/types';

export function useFlashcardSets() {
  const { user } = useUser();
  const firestore = useFirestore();

  const flashcardSetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/flashcardSets`),
      orderBy('name', 'asc')
    );
  }, [user, firestore]);

  const { data: flashcardSets, isLoading, error } = useCollection<FlashcardSet>(flashcardSetsQuery);

  return { flashcardSets, isLoading, error };
}
