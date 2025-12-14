import {
  doc,
  setDoc,
  getDoc,
  query,
  where,
  getDocs,
  collection,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { DateIdea, DateSwipe, DateMatch, AppError } from '../types';
import { DATE_IDEAS } from '../config/constants';

/**
 * Dates Service
 * Handles date idea swiping, matching, and history
 */

// Get all available date ideas for a couple
export const getAvailableDateIdeas = async (
  coupleId: string,
  userId: string,
  isPremium: boolean = false
): Promise<DateIdea[]> => {
  try {
    // Get user's already swiped ideas
    const swipesRef = collection(db, 'dateSwipes');
    const q = query(
      swipesRef,
      where('coupleId', '==', coupleId),
      where('userId', '==', userId)
    );
    const swipesSnapshot = await getDocs(q);
    
    const swipedIds = new Set<string>();
    swipesSnapshot.forEach((doc) => {
      swipedIds.add(doc.data().dateIdeaId);
    });
    
    // Filter out already swiped and premium (if not premium user)
    return DATE_IDEAS.filter((idea) => {
      if (swipedIds.has(idea.id)) return false;
      if (!isPremium && idea.isPremium) return false;
      return true;
    });
  } catch (error: any) {
    throw handleDatesError(error);
  }
};

// Swipe on a date idea (like or dislike)
export const swipeDateIdea = async (
  coupleId: string,
  userId: string,
  dateIdeaId: string,
  liked: boolean
): Promise<DateMatch | null> => {
  try {
    const swipeId = `${coupleId}_${userId}_${dateIdeaId}`;
    
    // Record the swipe
    await setDoc(doc(db, 'dateSwipes', swipeId), {
      coupleId,
      userId,
      dateIdeaId,
      liked,
      createdAt: serverTimestamp(),
    });
    
    // If liked, check if partner also liked
    if (liked) {
      const match = await checkForDateMatch(coupleId, userId, dateIdeaId);
      if (match) {
        return match;
      }
    }
    
    return null;
  } catch (error: any) {
    throw handleDatesError(error);
  }
};

// Check if both partners liked the same date idea
const checkForDateMatch = async (
  coupleId: string,
  currentUserId: string,
  dateIdeaId: string
): Promise<DateMatch | null> => {
  try {
    // Find partner's swipe on this idea
    const swipesRef = collection(db, 'dateSwipes');
    const q = query(
      swipesRef,
      where('coupleId', '==', coupleId),
      where('dateIdeaId', '==', dateIdeaId),
      where('liked', '==', true)
    );
    const swipesSnapshot = await getDocs(q);
    
    // Check if partner (different user) also liked
    let partnerLiked = false;
    swipesSnapshot.forEach((doc) => {
      if (doc.data().userId !== currentUserId) {
        partnerLiked = true;
      }
    });
    
    if (!partnerLiked) {
      return null;
    }
    
    // It's a match! Create match record
    const dateIdea = DATE_IDEAS.find(d => d.id === dateIdeaId);
    if (!dateIdea) {
      return null;
    }
    
    const matchId = `${coupleId}_${dateIdeaId}`;
    const matchData: Omit<DateMatch, 'dateIdea'> = {
      id: matchId,
      coupleId,
      matchedAt: new Date(),
    };
    
    await setDoc(doc(db, 'dateMatches', matchId), {
      ...matchData,
      dateIdeaId,
      matchedAt: serverTimestamp(),
    });
    
    return {
      ...matchData,
      dateIdea,
    };
  } catch (error: any) {
    throw handleDatesError(error);
  }
};

// Get all matches for a couple
export const getDateMatches = async (coupleId: string): Promise<DateMatch[]> => {
  try {
    const matchesRef = collection(db, 'dateMatches');
    const q = query(matchesRef, where('coupleId', '==', coupleId));
    const matchesSnapshot = await getDocs(q);
    
    const matches: DateMatch[] = [];
    matchesSnapshot.forEach((doc) => {
      const data = doc.data();
      const dateIdea = DATE_IDEAS.find(d => d.id === data.dateIdeaId);
      
      if (dateIdea) {
        matches.push({
          id: doc.id,
          coupleId: data.coupleId,
          dateIdea,
          matchedAt: data.matchedAt?.toDate() || new Date(),
        });
      }
    });
    
    // Sort by most recent
    matches.sort((a, b) => b.matchedAt.getTime() - a.matchedAt.getTime());
    
    return matches;
  } catch (error: any) {
    throw handleDatesError(error);
  }
};

// Subscribe to real-time date matches
export const subscribeToDateMatches = (
  coupleId: string,
  callback: (matches: DateMatch[]) => void
): Unsubscribe => {
  const matchesRef = collection(db, 'dateMatches');
  const q = query(matchesRef, where('coupleId', '==', coupleId));
  
  return onSnapshot(q, (snapshot) => {
    const matches: DateMatch[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      const dateIdea = DATE_IDEAS.find(d => d.id === data.dateIdeaId);
      
      if (dateIdea) {
        matches.push({
          id: doc.id,
          coupleId: data.coupleId,
          dateIdea,
          matchedAt: data.matchedAt?.toDate() || new Date(),
        });
      }
    });
    
    matches.sort((a, b) => b.matchedAt.getTime() - a.matchedAt.getTime());
    callback(matches);
  });
};

// Reset date swipes for a couple (start fresh)
export const resetDateSwipes = async (coupleId: string): Promise<void> => {
  try {
    const swipesRef = collection(db, 'dateSwipes');
    const q = query(swipesRef, where('coupleId', '==', coupleId));
    const swipesSnapshot = await getDocs(q);
    
    const deletePromises: Promise<void>[] = [];
    swipesSnapshot.forEach((doc) => {
      deletePromises.push(deleteDoc(doc.ref));
    });
    
    await Promise.all(deletePromises);
  } catch (error: any) {
    throw handleDatesError(error);
  }
};

// Get date idea by ID
export const getDateIdeaById = (dateIdeaId: string): DateIdea | undefined => {
  return DATE_IDEAS.find(d => d.id === dateIdeaId);
};

// Handle dates service errors
const handleDatesError = (error: any): AppError => {
  const errorMap: Record<string, string> = {
    'dates/not-found': 'Date idea not found',
    'permission-denied': 'You do not have permission to access date ideas',
  };
  
  return {
    code: error.code || 'unknown',
    message: errorMap[error.code] || error.message || 'An unexpected error occurred',
    originalError: error,
  };
};
