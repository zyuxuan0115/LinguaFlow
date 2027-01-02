import type {
  ByokSettings,
  ChatMessage,
  ChatRoom,
  CreateGroupResult,
  InviteMemberResult,
  PendingGroupInvite,
  UserProfile,
} from '@linguaflow/core';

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
  subscribeByokSettings(
    uid: string,
    callback: (settings: ByokSettings) => void,
  ): () => void;
  saveByokSettings(uid: string, settings: ByokSettings): Promise<void>;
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
    memberEmails?: string[],
  ): Promise<CreateGroupResult>;
  addMemberToGroupByEmail(
    roomId: string,
    currentUser: UserProfile,
    targetEmail: string,
  ): Promise<InviteMemberResult>;
  subscribePendingInvites(
    roomId: string,
    callback: (invites: PendingGroupInvite[]) => void,
  ): () => void;
  cancelPendingInvite(inviteId: string): Promise<void>;
  removeGroupMember(
    roomId: string,
    currentUid: string,
    targetUid: string,
  ): Promise<void>;
  promoteGroupMemberToOwner(
    roomId: string,
    currentUid: string,
    targetUid: string,
  ): Promise<void>;
  demoteSelfToMember(roomId: string, currentUid: string): Promise<void>;
  deleteGroupRoom(roomId: string, currentUid: string): Promise<void>;
  sendMessage(params: {
    roomId: string;
    sender: UserProfile;
    text: string;
    imageDataUrl?: string | null;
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
