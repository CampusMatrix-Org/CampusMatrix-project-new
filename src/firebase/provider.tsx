
'use client';

import React, { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, Auth, User } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

// Define the shape of the context state
interface FirebaseContextState {
  app: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

// Create the context with a default undefined value
const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

// Define the props for the provider component
interface FirebaseProviderProps {
  children: ReactNode;
}

/**
 * Provides Firebase app, auth, and firestore instances to children components.
 * Also manages user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  const [app, setApp] = useState<FirebaseApp | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [firestore, setFirestore] = useState<Firestore | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);
  const [userError, setUserError] = useState<Error | null>(null);

  useEffect(() => {
    let appInstance: FirebaseApp;
    if (!getApps().length) {
      appInstance = initializeApp(firebaseConfig);
    } else {
      appInstance = getApps()[0];
    }

    const authInstance = getAuth(appInstance);
    const firestoreInstance = getFirestore(appInstance);

    setApp(appInstance);
    setAuth(authInstance);
    setFirestore(firestoreInstance);

    const unsubscribe = onAuthStateChanged(
      authInstance,
      (user) => {
        setUser(user);
        setIsUserLoading(false);
      },
      (error) => {
        setUserError(error);
        setIsUserLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <FirebaseContext.Provider value={{ app, auth, firestore, user, isUserLoading, userError }}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Custom hook to access the entire Firebase context.
 * Throws an error if used outside of a FirebaseProvider.
 */
export const useFirebase = (): FirebaseContextState => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};

/**
 * Custom hook to get the initialized FirebaseApp instance.
 */
export const useFirebaseApp = (): FirebaseApp | null => {
  const { app } = useFirebase();
  return app;
};

/**
 * Custom hook to get the initialized Firestore instance.
 */
export const useFirestore = (): Firestore | null => {
  const { firestore } = useFirebase();
  return firestore;
};

/**
 * Custom hook to get the initialized Auth instance.
 */
export const useAuth = (): Auth | null => {
  const { auth } = useFirebase();
  return auth;
};
