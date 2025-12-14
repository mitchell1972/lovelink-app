import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User, SignUpCredentials, LoginCredentials, AppError } from '../types';
import { generatePartnerCode } from '../utils/helpers';

/**
 * Authentication Service
 * Handles all authentication and user management operations with Firebase
 */

// Create a new user account
export const signUp = async (credentials: SignUpCredentials): Promise<User> => {
  try {
    const { email, password, displayName } = credentials;
    
    // Create Firebase auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Update display name
    await updateProfile(firebaseUser, { displayName });
    
    // Generate unique partner code
    const partnerCode = await generateUniquePartnerCode();
    
    // Create user document in Firestore
    const userData: Omit<User, 'id'> = {
      email: email.toLowerCase(),
      displayName,
      partnerCode,
      isPremium: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await setDoc(doc(db, 'users', firebaseUser.uid), {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    return {
      id: firebaseUser.uid,
      ...userData,
    };
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Sign in existing user
export const signIn = async (credentials: LoginCredentials): Promise<User> => {
  try {
    const { email, password } = credentials;
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = await getUserById(userCredential.user.uid);
    
    if (!user) {
      throw new Error('User data not found');
    }
    
    return user;
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Sign out current user
export const signOut = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Send password reset email
export const resetPassword = async (email: string): Promise<void> => {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Get user by ID
export const getUserById = async (userId: string): Promise<User | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    
    if (!userDoc.exists()) {
      return null;
    }
    
    const data = userDoc.data();
    return {
      id: userDoc.id,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      partnerId: data.partnerId,
      partnerCode: data.partnerCode,
      isPremium: data.isPremium || false,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Get user by partner code
export const getUserByPartnerCode = async (code: string): Promise<User | null> => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('partnerCode', '==', code.toUpperCase()));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return null;
    }
    
    const userDoc = querySnapshot.docs[0];
    const data = userDoc.data();
    
    return {
      id: userDoc.id,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      partnerId: data.partnerId,
      partnerCode: data.partnerCode,
      isPremium: data.isPremium || false,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    };
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Link partner by code
export const linkPartner = async (currentUserId: string, partnerCode: string): Promise<User> => {
  try {
    const partner = await getUserByPartnerCode(partnerCode);
    
    if (!partner) {
      throw { code: 'partner/not-found', message: 'Partner code not found' };
    }
    
    if (partner.id === currentUserId) {
      throw { code: 'partner/self-link', message: 'You cannot link to yourself' };
    }
    
    if (partner.partnerId) {
      throw { code: 'partner/already-linked', message: 'This person is already linked to someone else' };
    }
    
    // Create couple document
    const coupleRef = doc(collection(db, 'couples'));
    await setDoc(coupleRef, {
      user1Id: currentUserId,
      user2Id: partner.id,
      createdAt: serverTimestamp(),
      streak: 0,
    });
    
    // Update both users with partner references
    await updateDoc(doc(db, 'users', currentUserId), {
      partnerId: partner.id,
      coupleId: coupleRef.id,
      updatedAt: serverTimestamp(),
    });
    
    await updateDoc(doc(db, 'users', partner.id), {
      partnerId: currentUserId,
      coupleId: coupleRef.id,
      updatedAt: serverTimestamp(),
    });
    
    // Return updated current user
    const updatedUser = await getUserById(currentUserId);
    if (!updatedUser) {
      throw new Error('Failed to retrieve updated user');
    }
    
    return updatedUser;
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Update user profile
export const updateUserProfile = async (
  userId: string,
  updates: Partial<Pick<User, 'displayName' | 'photoURL'>>
): Promise<User> => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    
    // Update Firebase auth profile if display name changed
    if (updates.displayName && auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: updates.displayName });
    }
    
    const updatedUser = await getUserById(userId);
    if (!updatedUser) {
      throw new Error('Failed to retrieve updated user');
    }
    
    return updatedUser;
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Upgrade to premium
export const upgradeToPremium = async (userId: string): Promise<User> => {
  try {
    await updateDoc(doc(db, 'users', userId), {
      isPremium: true,
      premiumSince: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    
    const updatedUser = await getUserById(userId);
    if (!updatedUser) {
      throw new Error('Failed to retrieve updated user');
    }
    
    return updatedUser;
  } catch (error: any) {
    throw handleAuthError(error);
  }
};

// Generate unique partner code (check for collisions)
const generateUniquePartnerCode = async (): Promise<string> => {
  let code: string;
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;
  
  while (!isUnique && attempts < maxAttempts) {
    code = generatePartnerCode();
    const existing = await getUserByPartnerCode(code);
    isUnique = !existing;
    attempts++;
  }
  
  if (!isUnique) {
    throw new Error('Failed to generate unique partner code');
  }
  
  return code!;
};

// Listen to auth state changes
export const subscribeToAuthState = (
  callback: (user: FirebaseUser | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, callback);
};

// Handle Firebase auth errors
const handleAuthError = (error: any): AppError => {
  const errorMap: Record<string, string> = {
    'auth/email-already-in-use': 'This email is already registered',
    'auth/invalid-email': 'Please enter a valid email address',
    'auth/operation-not-allowed': 'Email/password accounts are not enabled',
    'auth/weak-password': 'Password should be at least 6 characters',
    'auth/user-disabled': 'This account has been disabled',
    'auth/user-not-found': 'No account found with this email',
    'auth/wrong-password': 'Incorrect password',
    'auth/too-many-requests': 'Too many attempts. Please try again later',
    'auth/network-request-failed': 'Network error. Please check your connection',
    'partner/not-found': 'Partner code not found',
    'partner/self-link': 'You cannot link to yourself',
    'partner/already-linked': 'This person is already linked to someone else',
  };
  
  return {
    code: error.code || 'unknown',
    message: errorMap[error.code] || error.message || 'An unexpected error occurred',
    originalError: error,
  };
};
