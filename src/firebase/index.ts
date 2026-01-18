'use client';

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

// Hooks and providers
export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';
export { useDoc } from './firestore/use-doc';
export { useCollection } from './firestore/use-collection';


interface FirebaseInstances {
    app: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
}

let firebaseInstances: FirebaseInstances | null = null;

/**
 * Initializes Firebase and returns the app, auth, and firestore instances.
 * This function handles both client and server-side initialization, ensuring
 * that Firebase is only initialized once.
 * 
 * @returns {FirebaseInstances} The initialized Firebase instances.
 */
export function initializeFirebase(): FirebaseInstances {
    if (typeof window !== 'undefined') {
        // Client-side execution
        if (!firebaseInstances) {
            const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
            const auth = getAuth(app);
            const firestore = getFirestore(app);
            firebaseInstances = { app, auth, firestore };
        }
        return firebaseInstances;
    }
    
    // This should ideally not be hit in a pure client-side setup with 'use client'
    // but provides a fallback.
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return { app, auth, firestore };
}
