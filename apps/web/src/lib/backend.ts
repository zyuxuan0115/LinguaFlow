import type { ChatMessage, ChatRoom, UserProfile } from '@linguaflow/core';

export type BackendMode = 'firebase' | 'demo';

export interface ChatBackend {
  mode: BackendMode;
  subscribeAuth(callback: (user: UserProfile | null) => void): () => void;
  signUpWithEmail(params: {
    email: string;
    password: string;
    displayName: string;
    preferredLanguage: string;
  }): Promise<UserProfile>;
  signInWithEmail(email: string, password: string): Promise<UserProfile>;
  signInWithGoogle(preferredLanguage: string): Promise<UserProfile>;
  signOut(): Promise<void>;
  updatePreferredLanguage(uid: string, language: string): Promise<void>;
  subscribeRooms(
    uid: string,
    callback: (rooms: ChatRoom[]) => void,
    onError?: (err: Error) => void,
  ): () => void;
  subscribeMessages(
    roomId: string,
    callback: (messages: ChatMessage[]) => void,
    onError?: (err: Error) => void,
  ): () => void;
  createDirectMessage(
    currentUser: UserProfile,
    targetEmail: string,
  ): Promise<ChatRoom>;
  createGroupRoom(
    currentUser: UserProfile,
    groupName: string,
  ): Promise<ChatRoom>;
  joinGroupByCode(
    currentUser: UserProfile,
    inviteCode: string,
  ): Promise<ChatRoom>;
  sendMessage(params: {
    roomId: string;
    sender: UserProfile;
    text: string;
  }): Promise<void>;
}

export function isFirebaseConfigured(): boolean {
  const useEmulator = import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true';
  if (useEmulator) return true;
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID,
  );
}
