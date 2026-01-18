'use client';

import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useUser, useFirestore } from '@/firebase';
import type { User as UserProfile } from '@/lib/types';

export function useUserProfile() {
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, isLoading, error } = useDoc<UserProfile>(userDocRef);

  return { userProfile, isLoading, error };
}
