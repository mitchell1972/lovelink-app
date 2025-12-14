import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBHUcetrFlVO_fo3taK5u5fTZbewbb3Wic",
  authDomain: "lovelink-29e27.firebaseapp.com",
  projectId: "lovelink-29e27",
  storageBucket: "lovelink-29e27.firebasestorage.app",
  messagingSenderId: "312038347974",
  appId: "1:312038347974:web:95b84d5a93318ea2d673c7"
};

// Initialize Firebase (prevent re-initialization)
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
  db = getFirestore(app);
  storage = getStorage(app);
} else {
  app = getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
export default firebaseConfig;