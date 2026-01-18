'use client';

import { useMemo } from 'react';
import { collection, query, orderBy } from 'firebase/firestore';
import { useCollection, useUser, useFirestore } from '@/firebase';
import { LibraryFile } from '@/lib/types';

export function useLibraryFiles() {
  const { user } = useUser();
  const firestore = useFirestore();

  const libraryFilesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/libraryFiles`),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: files, isLoading, error } = useCollection<LibraryFile>(libraryFilesQuery);

  return { files, isLoading, error };
}
