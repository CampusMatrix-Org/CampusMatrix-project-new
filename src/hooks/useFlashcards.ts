
'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { Flashcard } from '@/lib/types';

export function useFlashcards(flashcardSetId: string | null) {
  const { user } = useUser();
  const firestore = useFirestore();

  const flashcardsQuery = useMemo(() => {
    if (!user || !firestore || !flashcardSetId) return null;
    return query(
      collection(firestore, `users/${user.uid}/flashcardSets/${flashcardSetId}/flashcards`)
    );
  }, [user, firestore, flashcardSetId]);

  const { data: flashcards, isLoading, error } = useCollection<Flashcard>(flashcardsQuery);

  return { flashcards, isLoading, error };
}
