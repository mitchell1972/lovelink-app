import { create } from 'zustand';
import { User, Partner, AuthState, SignUpCredentials, LoginCredentials } from '../types';
import * as authService from '../services/auth.service';

interface AuthStore extends AuthState {
  // Actions
  signUp: (credentials: SignUpCredentials) => Promise<void>;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  linkPartner: (partnerCode: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User | null) => void;
  setPartner: (partner: Partner | null) => void;
  setLoading: (isLoading: boolean) => void;
  upgradeToPremium: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<User, 'displayName' | 'photoURL'>>) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  // Initial state
  user: null,
  partner: null,
  isLoading: true,
  isAuthenticated: false,
  isPaired: false,
  
  // Sign up action
  signUp: async (credentials) => {
    set({ isLoading: true });
    try {
      const user = await authService.signUp(credentials);
      set({
        user,
        isAuthenticated: true,
        isPaired: false,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  
  // Sign in action
  signIn: async (credentials) => {
    set({ isLoading: true });
    try {
      const user = await authService.signIn(credentials);
      let partner: Partner | null = null;
      
      // Fetch partner details if linked
      if (user.partnerId) {
        const partnerData = await authService.getUserById(user.partnerId);
        if (partnerData) {
          partner = {
            id: partnerData.id,
            displayName: partnerData.displayName,
            photoURL: partnerData.photoURL,
          };
        }
      }
      
      set({
        user,
        partner,
        isAuthenticated: true,
        isPaired: !!user.partnerId,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  
  // Sign out action
  signOut: async () => {
    set({ isLoading: true });
    try {
      await authService.signOut();
      set({
        user: null,
        partner: null,
        isAuthenticated: false,
        isPaired: false,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  
  // Reset password action
  resetPassword: async (email) => {
    await authService.resetPassword(email);
  },
  
  // Link partner action
  linkPartner: async (partnerCode) => {
    const { user } = get();
    if (!user) throw new Error('Not authenticated');
    
    set({ isLoading: true });
    try {
      const updatedUser = await authService.linkPartner(user.id, partnerCode);
      
      let partner: Partner | null = null;
      if (updatedUser.partnerId) {
        const partnerData = await authService.getUserById(updatedUser.partnerId);
        if (partnerData) {
          partner = {
            id: partnerData.id,
            displayName: partnerData.displayName,
            photoURL: partnerData.photoURL,
          };
        }
      }
      
      set({
        user: updatedUser,
        partner,
        isPaired: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  
  // Refresh user data
  refreshUser: async () => {
    const { user } = get();
    if (!user) return;
    
    try {
      const refreshedUser = await authService.getUserById(user.id);
      if (refreshedUser) {
        let partner: Partner | null = null;
        
        if (refreshedUser.partnerId) {
          const partnerData = await authService.getUserById(refreshedUser.partnerId);
          if (partnerData) {
            partner = {
              id: partnerData.id,
              displayName: partnerData.displayName,
              photoURL: partnerData.photoURL,
            };
          }
        }
        
        set({
          user: refreshedUser,
          partner,
          isPaired: !!refreshedUser.partnerId,
        });
      }
    } catch (error) {
      console.error('Failed to refresh user:', error);
    }
  },
  
  // Set user (used by auth listener)
  setUser: (user) => {
    set({
      user,
      isAuthenticated: !!user,
      isPaired: !!user?.partnerId,
    });
  },
  
  // Set partner
  setPartner: (partner) => {
    set({ partner });
  },
  
  // Set loading state
  setLoading: (isLoading) => {
    set({ isLoading });
  },
  
  // Upgrade to premium
  upgradeToPremium: async () => {
    const { user } = get();
    if (!user) throw new Error('Not authenticated');
    
    set({ isLoading: true });
    try {
      const updatedUser = await authService.upgradeToPremium(user.id);
      set({
        user: updatedUser,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  
  // Update profile
  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) throw new Error('Not authenticated');
    
    set({ isLoading: true });
    try {
      const updatedUser = await authService.updateUserProfile(user.id, updates);
      set({
        user: updatedUser,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
}));
