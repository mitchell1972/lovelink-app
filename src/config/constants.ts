import { Prompt, DateIdea, PromptCategory, DateCategory } from '../types';

// Color palette - romantic, warm theme
export const COLORS = {
  // Primary colors
  primary: '#e94560',
  primaryDark: '#c73e54',
  primaryLight: '#ff6b81',
  
  // Secondary colors
  secondary: '#0f3460',
  secondaryLight: '#16213e',
  
  // Accent colors
  accent: '#f8b500',
  accentLight: '#ffd369',
  
  // Background colors
  background: '#1a1a2e',
  backgroundLight: '#25274d',
  surface: '#2e2e4d',
  
  // Text colors
  textPrimary: '#ffffff',
  textSecondary: '#b8b8d1',
  textMuted: '#6c6c8a',
  
  // Status colors
  success: '#4ecca3',
  error: '#ff6b6b',
  warning: '#ffd369',
  info: '#74b9ff',
  
  // Gradient colors
  gradientStart: '#e94560',
  gradientEnd: '#0f3460',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    hero: 36,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Daily prompts database
export const PROMPTS: Prompt[] = [
  // Connection prompts (free)
  { id: 'p1', question: 'What made you smile today?', category: 'connection', isPremium: false },
  { id: 'p2', question: 'What is one thing you appreciate about me?', category: 'appreciation', isPremium: false },
  { id: 'p3', question: 'Share a memory from our first date.', category: 'memories', isPremium: false },
  { id: 'p4', question: 'If we could travel anywhere together, where would it be?', category: 'dreams', isPremium: false },
  { id: 'p5', question: 'Describe your perfect weekend together.', category: 'dreams', isPremium: false },
  { id: 'p6', question: 'What song reminds you of our relationship?', category: 'memories', isPremium: false },
  { id: 'p7', question: 'What\'s something new you\'d like us to try together?', category: 'connection', isPremium: false },
  { id: 'p8', question: 'What\'s your favorite thing about coming home to me?', category: 'appreciation', isPremium: false },
  { id: 'p9', question: 'What moment from this week brought you the most joy?', category: 'connection', isPremium: false },
  { id: 'p10', question: 'If you could relive one day with me, which would it be?', category: 'memories', isPremium: false },
  
  // Deep prompts (premium)
  { id: 'p11', question: 'What fear would you like me to help you overcome?', category: 'deep', isPremium: true },
  { id: 'p12', question: 'How has our relationship changed you for the better?', category: 'deep', isPremium: true },
  { id: 'p13', question: 'What\'s something you\'ve never told me but want to?', category: 'deep', isPremium: true },
  { id: 'p14', question: 'Where do you see us in 10 years?', category: 'deep', isPremium: true },
  { id: 'p15', question: 'What\'s the hardest thing about loving me?', category: 'deep', isPremium: true },
  
  // Playful prompts (premium)
  { id: 'p16', question: 'If we were characters in a movie, what genre would it be?', category: 'playful', isPremium: true },
  { id: 'p17', question: 'What\'s your most embarrassing moment with me?', category: 'playful', isPremium: true },
  { id: 'p18', question: 'If you could have any superpower to use in our relationship, what would it be?', category: 'playful', isPremium: true },
  { id: 'p19', question: 'What celebrity couple are we most like?', category: 'playful', isPremium: true },
  { id: 'p20', question: 'What\'s the weirdest thing you love about me?', category: 'playful', isPremium: true },
  
  // Spicy prompts (premium)
  { id: 'p21', question: 'What\'s something you\'ve always wanted to try together?', category: 'spicy', isPremium: true },
  { id: 'p22', question: 'Describe the perfect romantic evening with me.', category: 'spicy', isPremium: true },
  { id: 'p23', question: 'What\'s your favorite way for me to show you affection?', category: 'spicy', isPremium: true },
  { id: 'p24', question: 'What outfit of mine drives you wild?', category: 'spicy', isPremium: true },
  { id: 'p25', question: 'Where\'s the most adventurous place you\'d want to kiss me?', category: 'spicy', isPremium: true },
];

// Date ideas database
export const DATE_IDEAS: DateIdea[] = [
  // Free date ideas
  { id: 'd1', title: 'Picnic in the Park', description: 'Pack your favorite snacks and enjoy nature together', category: 'romantic', isPremium: false },
  { id: 'd2', title: 'Cooking Challenge', description: 'Pick a random recipe and cook it together', category: 'creative', isPremium: false },
  { id: 'd3', title: 'Stargazing Night', description: 'Find a quiet spot and watch the stars', category: 'romantic', isPremium: false },
  { id: 'd4', title: 'Dance in the Living Room', description: 'Put on your favorite songs and dance like nobody\'s watching', category: 'cozy', isPremium: false },
  { id: 'd5', title: 'Museum or Art Gallery', description: 'Explore culture and discuss what you see', category: 'adventure', isPremium: false },
  { id: 'd6', title: 'Hiking Adventure', description: 'Find a scenic trail and enjoy the outdoors', category: 'adventure', isPremium: false },
  { id: 'd7', title: 'Board Game Night', description: 'Break out the games and get competitive', category: 'cozy', isPremium: false },
  { id: 'd8', title: 'Volunteer Together', description: 'Give back to your community as a team', category: 'free', isPremium: false },
  { id: 'd9', title: 'Sunrise or Sunset Watch', description: 'Wake up early or stay up late for the views', category: 'romantic', isPremium: false },
  { id: 'd10', title: 'Photo Walk', description: 'Explore your city and capture moments together', category: 'creative', isPremium: false },
  
  // Premium date ideas
  { id: 'd11', title: 'Wine Tasting Experience', description: 'Visit a local vineyard or wine bar', category: 'foodie', isPremium: true },
  { id: 'd12', title: 'Couples Spa Day', description: 'Relax and unwind with massages and treatments', category: 'romantic', isPremium: true },
  { id: 'd13', title: 'Hot Air Balloon Ride', description: 'See the world from a new perspective', category: 'adventure', isPremium: true },
  { id: 'd14', title: 'Private Cooking Class', description: 'Learn a new cuisine from a professional chef', category: 'foodie', isPremium: true },
  { id: 'd15', title: 'Weekend Getaway', description: 'Book a surprise trip to somewhere new', category: 'adventure', isPremium: true },
  { id: 'd16', title: 'Pottery Class', description: 'Get creative and make something together', category: 'creative', isPremium: true },
  { id: 'd17', title: 'Rooftop Dinner', description: 'Dine under the stars at a fancy restaurant', category: 'romantic', isPremium: true },
  { id: 'd18', title: 'Escape Room Challenge', description: 'Work together to solve puzzles and escape', category: 'adventure', isPremium: true },
  { id: 'd19', title: 'Private Movie Screening', description: 'Rent a theatre or set up a backyard cinema', category: 'cozy', isPremium: true },
  { id: 'd20', title: 'Dance Lessons', description: 'Learn salsa, tango, or swing together', category: 'creative', isPremium: true },
];

// Get prompts by category
export const getPromptsByCategory = (category: PromptCategory, includePremium = false): Prompt[] => {
  return PROMPTS.filter(p => p.category === category && (includePremium || !p.isPremium));
};

// Get random prompt
export const getRandomPrompt = (includePremium = false): Prompt => {
  const available = PROMPTS.filter(p => includePremium || !p.isPremium);
  return available[Math.floor(Math.random() * available.length)];
};

// Get date ideas by category
export const getDateIdeasByCategory = (category: DateCategory, includePremium = false): DateIdea[] => {
  return DATE_IDEAS.filter(d => d.category === category && (includePremium || !d.isPremium));
};

// Get random date idea
export const getRandomDateIdea = (includePremium = false): DateIdea => {
  const available = DATE_IDEAS.filter(d => includePremium || !d.isPremium);
  return available[Math.floor(Math.random() * available.length)];
};

// Premium pricing
export const PREMIUM_PRICE = {
  monthly: 4.99,
  yearly: 39.99,
  currency: 'GBP',
};

// Partner code settings
export const PARTNER_CODE_LENGTH = 6;
export const PARTNER_CODE_EXPIRY_HOURS = 24;
