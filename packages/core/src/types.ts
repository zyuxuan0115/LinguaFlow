export type RoomType = 'dm' | 'group';

export type MemberRole = 'owner' | 'member';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  preferredLanguage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface RoomMemberInfo {
  displayName: string;
  photoURL: string | null;
  role: MemberRole;
  joinedAt?: unknown;
}

export interface RoomLastMessage {
  text: string;
  senderId: string;
  senderName: string;
  sourceLanguage: string;
  createdAt?: unknown;
}

export interface ChatRoom {
  id: string;
  type: RoomType;
  name: string;
  dmKey: string | null;
  inviteCode: string | null;
  memberIds: string[];
  ownerIds?: string[];
  members: Record<string, RoomMemberInfo>;
  lastMessage: RoomLastMessage | null;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  originalText: string;
  imageDataUrl?: string | null;
  sourceLanguage: string;
  createdAtMs: number;
}

export interface CachedTranslation {
  messageId: string;
  targetLanguage: string;
  translatedText: string;
  detectedLanguage: string;
  model: string;
  createdAtMs: number;
}

export interface TokenUsage {
  promptTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface TranslationBatchItem {
  id: string;
  senderName: string;
  originalText: string;
  sourceLanguage?: string;
}

export interface TranslationResultItem {
  id: string;
  translatedText: string;
  detectedLanguage: string;
  skipped: boolean;
}

export interface GeminiModelInfo {
  id: string;
  displayName: string;
  description?: string;
}

export interface ByokSettings {
  apiKey: string;
  model: string;
  autoTranslate: boolean;
}

export interface PendingGroupInvite {
  id: string;
  roomId: string;
  groupName: string;
  email: string;
  invitedByUid: string;
  invitedByName: string;
  createdAt?: unknown;
}

export interface InviteMemberResult {
  status: 'added' | 'pending_registration';
  email: string;
  groupName: string;
  roomId: string;
}

export interface CreateGroupResult {
  room: ChatRoom;
  pendingEmails: string[];
}
