import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';

export const firebaseConfig = {
  apiKey: 'AIzaSyA5GtiWUV156FEuVjckoG9eCDK6bP0CRG0',
  authDomain: 'thecode-567e1.firebaseapp.com',
  projectId: 'thecode-567e1',
  storageBucket: 'thecode-567e1.firebasestorage.app',
  messagingSenderId: '49244788248',
  appId: '1:49244788248:web:24edc564c772fa44d0956d'
};

/**
 * Safely initializes and reuses the singleton Firebase Web App instance.
 */
export function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}
