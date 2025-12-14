// User types
export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  partnerId?: string;
  partnerCode: string;
  isPremium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Partner {
  id: string;
  displayName: string;
  photoURL?: string;
}

// Authentication types
export interface AuthState {
  user: User | null;
  partner: Partner | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isPaired: boolean;
}

export interface SignUpCredentials {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Prompt types
export interface Prompt {
  id: string;
  question: string;
  category: PromptCategory;
  isPremium: boolean;
}

export type PromptCategory = 'connection' | 'memories' | 'dreams' | 'appreciation' | 'playful' | 'deep' | 'spicy';

export interface PromptResponse {
  id: string;
  promptId: string;
  coupleId: string;
  userId: string;
  answer: string;
  createdAt: Date;
}

export interface DailyPromptSession {
  id: string;
  coupleId: string;
  promptId: string;
  prompt: Prompt;
  userResponse?: PromptResponse;
  partnerResponse?: PromptResponse;
  date: string; // YYYY-MM-DD format
  isComplete: boolean;
}

// Photo types
export interface SharedPhoto {
  id: string;
  coupleId: string;
  userId: string;
  imageUrl: string;
  caption?: string;
  createdAt: Date;
}

// Date ideas types
export interface DateIdea {
  id: string;
  title: string;
  description: string;
  category: DateCategory;
  isPremium: boolean;
}

export type DateCategory = 'adventure' | 'romantic' | 'cozy' | 'creative' | 'free' | 'foodie';

export interface DateSwipe {
  id: string;
  coupleId: string;
  dateIdeaId: string;
  userId: string;
  liked: boolean;
  createdAt: Date;
}

export interface DateMatch {
  id: string;
  coupleId: string;
  dateIdea: DateIdea;
  matchedAt: Date;
}

// Thumb Kiss types
export interface ThumbKissSession {
  id: string;
  coupleId: string;
  state: 'waiting' | 'connected' | 'complete';
  userHolding: boolean;
  partnerHolding: boolean;
  connectedAt?: Date;
  completedAt?: Date;
}

// Couple types
export interface Couple {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: Date;
  streak: number;
  lastActivityDate?: string;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Onboarding: undefined;
};

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

export type OnboardingStackParamList = {
  LinkPartner: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Prompts: undefined;
  Photos: undefined;
  Dates: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  ThumbKiss: undefined;
  Premium: undefined;
};

// Notification types
export interface PushNotification {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  originalError?: unknown;
}
