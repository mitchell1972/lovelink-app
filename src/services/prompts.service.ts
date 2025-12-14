import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  query,
  where,
  getDocs,
  collection,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Prompt, PromptResponse, DailyPromptSession, AppError } from '../types';
import { PROMPTS, getRandomPrompt } from '../config/constants';
import { getTodayDateString } from '../utils/helpers';

/**
 * Prompts Service
 * Handles daily prompts, responses, and real-time sync between partners
 */

// Get today's prompt session for a couple
export const getTodayPromptSession = async (coupleId: string): Promise<DailyPromptSession | null> => {
  try {
    const today = getTodayDateString();
    const sessionRef = doc(db, 'promptSessions', `${coupleId}_${today}`);
    const sessionDoc = await getDoc(sessionRef);
    
    if (!sessionDoc.exists()) {
      return null;
    }
    
    const data = sessionDoc.data();
    const prompt = PROMPTS.find(p => p.id === data.promptId);
    
    if (!prompt) {
      return null;
    }
    
    return {
      id: sessionDoc.id,
      coupleId: data.coupleId,
      promptId: data.promptId,
      prompt,
      userResponse: data.userResponse,
      partnerResponse: data.partnerResponse,
      date: data.date,
      isComplete: data.isComplete || false,
    };
  } catch (error: any) {
    throw handlePromptError(error);
  }
};

// Create a new prompt session for today
export const createTodayPromptSession = async (
  coupleId: string,
  isPremium: boolean = false
): Promise<DailyPromptSession> => {
  try {
    const today = getTodayDateString();
    const sessionId = `${coupleId}_${today}`;
    
    // Check if session already exists
    const existing = await getTodayPromptSession(coupleId);
    if (existing) {
      return existing;
    }
    
    // Get random prompt
    const prompt = getRandomPrompt(isPremium);
    
    const sessionData = {
      coupleId,
      promptId: prompt.id,
      date: today,
      isComplete: false,
      createdAt: serverTimestamp(),
    };
    
    await setDoc(doc(db, 'promptSessions', sessionId), sessionData);
    
    return {
      id: sessionId,
      coupleId,
      promptId: prompt.id,
      prompt,
      date: today,
      isComplete: false,
    };
  } catch (error: any) {
    throw handlePromptError(error);
  }
};

// Submit a response to today's prompt
export const submitPromptResponse = async (
  coupleId: string,
  userId: string,
  answer: string,
  isUserNotPartner: boolean = true
): Promise<DailyPromptSession> => {
  try {
    const today = getTodayDateString();
    const sessionId = `${coupleId}_${today}`;
    const sessionRef = doc(db, 'promptSessions', sessionId);
    
    // Get current session
    const sessionDoc = await getDoc(sessionRef);
    if (!sessionDoc.exists()) {
      throw { code: 'prompt/no-session', message: 'No prompt session found for today' };
    }
    
    const sessionData = sessionDoc.data();
    
    // Create response object
    const response: PromptResponse = {
      id: `${sessionId}_${userId}`,
      promptId: sessionData.promptId,
      coupleId,
      userId,
      answer,
      createdAt: new Date(),
    };
    
    // Store response in subcollection
    await setDoc(doc(db, 'promptSessions', sessionId, 'responses', userId), {
      ...response,
      createdAt: serverTimestamp(),
    });
    
    // Update session with response reference
    const updateField = isUserNotPartner ? 'userResponse' : 'partnerResponse';
    const otherField = isUserNotPartner ? 'partnerResponse' : 'userResponse';
    
    const updates: any = {
      [updateField]: response,
      updatedAt: serverTimestamp(),
    };
    
    // Check if both responses are now complete
    if (sessionData[otherField]) {
      updates.isComplete = true;
    }
    
    await updateDoc(sessionRef, updates);
    
    // Return updated session
    const updatedSession = await getTodayPromptSession(coupleId);
    if (!updatedSession) {
      throw new Error('Failed to retrieve updated session');
    }
    
    return updatedSession;
  } catch (error: any) {
    throw handlePromptError(error);
  }
};

// Get prompt history for a couple
export const getPromptHistory = async (
  coupleId: string,
  limitCount: number = 30
): Promise<DailyPromptSession[]> => {
  try {
    const sessionsRef = collection(db, 'promptSessions');
    const q = query(
      sessionsRef,
      where('coupleId', '==', coupleId),
      where('isComplete', '==', true),
      orderBy('date', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    const sessions: DailyPromptSession[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const prompt = PROMPTS.find(p => p.id === data.promptId);
      
      if (prompt) {
        sessions.push({
          id: doc.id,
          coupleId: data.coupleId,
          promptId: data.promptId,
          prompt,
          userResponse: data.userResponse,
          partnerResponse: data.partnerResponse,
          date: data.date,
          isComplete: data.isComplete,
        });
      }
    });
    
    return sessions;
  } catch (error: any) {
    throw handlePromptError(error);
  }
};

// Subscribe to real-time updates on today's prompt session
export const subscribeToPromptSession = (
  coupleId: string,
  callback: (session: DailyPromptSession | null) => void
): Unsubscribe => {
  const today = getTodayDateString();
  const sessionId = `${coupleId}_${today}`;
  const sessionRef = doc(db, 'promptSessions', sessionId);
  
  return onSnapshot(sessionRef, (doc) => {
    if (!doc.exists()) {
      callback(null);
      return;
    }
    
    const data = doc.data();
    const prompt = PROMPTS.find(p => p.id === data.promptId);
    
    if (!prompt) {
      callback(null);
      return;
    }
    
    callback({
      id: doc.id,
      coupleId: data.coupleId,
      promptId: data.promptId,
      prompt,
      userResponse: data.userResponse,
      partnerResponse: data.partnerResponse,
      date: data.date,
      isComplete: data.isComplete || false,
    });
  });
};

// Get prompt by ID
export const getPromptById = (promptId: string): Prompt | undefined => {
  return PROMPTS.find(p => p.id === promptId);
};

// Get all prompts (filtered by premium status)
export const getAllPrompts = (includePremium: boolean = false): Prompt[] => {
  if (includePremium) {
    return PROMPTS;
  }
  return PROMPTS.filter(p => !p.isPremium);
};

// Handle prompt service errors
const handlePromptError = (error: any): AppError => {
  const errorMap: Record<string, string> = {
    'prompt/no-session': 'No prompt session found for today',
    'prompt/already-answered': 'You have already answered today\'s prompt',
    'permission-denied': 'You do not have permission to access this prompt',
  };
  
  return {
    code: error.code || 'unknown',
    message: errorMap[error.code] || error.message || 'An unexpected error occurred',
    originalError: error,
  };
};
