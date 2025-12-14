# LoveLink - Couples Connection App 💕

A mobile app for couples to stay connected through daily prompts, photo sharing, date ideas, and more.

![React Native](https://img.shields.io/badge/React_Native-0.76-blue)
![Expo](https://img.shields.io/badge/Expo-52-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Firebase](https://img.shields.io/badge/Firebase-11-orange)

## Features

- **Daily Prompts** - Answer meaningful questions together and see each other's responses
- **Photo Sharing** - Share moments from your day privately with your partner
- **Thumb Kiss** - Feel connected across any distance with synchronized touch
- **Date Ideas** - Tinder-style swiping to find dates you both love
- **Partner Linking** - Connect with your partner using a unique 6-character code
- **Premium Features** - Unlock deeper prompts and more date ideas

## Tech Stack

- **Frontend**: React Native with Expo
- **State Management**: Zustand
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Navigation**: React Navigation 7
- **Language**: TypeScript
- **Styling**: StyleSheet with custom design system

## Project Structure

```
lovelink-app/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Avatar.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ErrorBoundary.tsx
│   │
│   ├── screens/          # Screen components
│   │   ├── auth/         # Authentication screens
│   │   ├── onboarding/   # Partner linking
│   │   └── main/         # Main app screens
│   │
│   ├── navigation/       # Navigation configuration
│   ├── services/         # API and Firebase services
│   ├── stores/           # Zustand state stores
│   ├── hooks/            # Custom React hooks
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utility functions
│   ├── config/           # App configuration
│   └── assets/           # Images and fonts
│
├── app.json              # Expo configuration
├── package.json          # Dependencies
└── tsconfig.json         # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator
- Firebase project

### Installation

1. **Clone and install dependencies**

```bash
cd lovelink-app
npm install
```

2. **Configure Firebase**

Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com) and enable:
- Authentication (Email/Password)
- Cloud Firestore
- Storage

Update the Firebase configuration in `src/config/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

Or use environment variables in `.env`:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
```

3. **Set up Firestore Security Rules**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && 
        resource.data.partnerId == request.auth.uid;
    }
    
    // Couples collection
    match /couples/{coupleId} {
      allow read, write: if request.auth != null && 
        (resource.data.user1Id == request.auth.uid || 
         resource.data.user2Id == request.auth.uid);
    }
    
    // Prompt sessions
    match /promptSessions/{sessionId} {
      allow read, write: if request.auth != null;
    }
    
    // Date swipes and matches
    match /dateSwipes/{swipeId} {
      allow read, write: if request.auth != null;
    }
    
    match /dateMatches/{matchId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

4. **Run the app**

```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Development

### Available Scripts

```bash
npm start          # Start Expo dev server
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
npm run web        # Run in web browser
npm test           # Run tests
npm run lint       # Lint code
npm run typecheck  # Check TypeScript types
```

### Adding New Screens

1. Create the screen in `src/screens/[category]/`
2. Export from `src/screens/index.ts`
3. Add to navigation in `src/navigation/RootNavigator.tsx`
4. Update types in `src/types/index.ts` if needed

### State Management

We use Zustand for global state. See `src/stores/authStore.ts` for an example.

## Building for Production

### Using EAS Build (Recommended)

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Log in to Expo:
```bash
eas login
```

3. Configure EAS:
```bash
eas build:configure
```

4. Build for iOS:
```bash
eas build --platform ios
```

5. Build for Android:
```bash
eas build --platform android
```

### App Store Submission

**iOS (App Store)**
- Apple Developer account: £79/year
- Run `eas submit --platform ios`

**Android (Google Play)**
- Google Play Developer account: £20 one-time
- Run `eas submit --platform android`

## Premium Features

Premium subscription unlocks:
- All prompt categories (Deep, Playful, Spicy)
- All date ideas
- Unlimited photo storage
- Priority support

**Pricing:**
- Monthly: £4.99
- Yearly: £39.99

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is proprietary. All rights reserved.

## Support

For support, email support@lovelink.app or open an issue.

---

Made with 💕 for couples everywhere
