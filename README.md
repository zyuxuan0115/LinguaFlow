# LinguaFlow

**BYOK (Bring Your Own Key) Real-Time Multilingual Chat & Group Chat** powered by Firebase + Google Gemini (`gemini-helium`).

## Architecture Highlights
- **Zero translation cost for the host**: Every user enters their own Gemini API Key locally in the client. The key is never uploaded to Firebase.
- **Client-side direct translation**: Firestore stores only original messages. Receiving clients translate incoming non-native messages directly via Gemini API with recent conversation context and batching.
- **Local translation cache**: Translated messages are cached in IndexedDB (`(messageId, targetLanguage)`) so revisiting history consumes 0 tokens.
- **Shared Core (`packages/core`)**: Types, language catalog, and the BYOK Gemini translation engine are framework-agnostic and ready to be shared with future Expo (iOS / Android) apps.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

### Mode 1: Instant Multi-Tab Demo Mode (No Firebase setup required)
If `apps/web/.env.local` is not configured yet, LinguaFlow automatically starts in **Local Multi-Tab Demo Mode**:
1. Open two browser tabs at `http://localhost:5173`.
2. Log in as **Alice (中文)** in Tab 1 and **Bob (EN)** or **Kenji (日本語)** in Tab 2.
3. Click the bottom-left **Gemini Key** button in each tab and paste a Gemini API Key from [Google AI Studio](https://aistudio.google.com/apikey).
4. Chat in your own language and watch the other tab translate in real time!

### Mode 2: Connect Your Firebase Project
1. Copy `apps/web/.env.example` to `apps/web/.env.local` and fill in your Firebase Web App credentials.
2. Enable **Email/Password** and **Google** sign-in in Firebase Authentication.
3. Deploy Firestore rules & indexes:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore
   ```
4. Or run local Firebase Emulators (`VITE_USE_FIREBASE_EMULATOR=true` in `.env.local`):
   ```bash
   npm run emulators
   ```
