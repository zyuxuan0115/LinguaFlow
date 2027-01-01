import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type Auth,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  Timestamp,
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from 'firebase/firestore';
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_LANGUAGE,
  makeDmKey,
  resolveSupportedLanguage,
  type ByokSettings,
  type ChatMessage,
  type ChatRoom,
  type UserProfile,
} from '@linguaflow/core';
import type { ChatBackend } from './backend';

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let emulatorsConnected = false;

function getFirebaseServices(): { auth: Auth; db: Firestore } {
  if (!appInstance) {
    const useEmulator = import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true';
    const config = {
      apiKey:
        import.meta.env.VITE_FIREBASE_API_KEY ||
        (useEmulator ? 'demo-api-key' : ''),
      authDomain:
        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
        (useEmulator ? 'demo-linguaflow.firebaseapp.com' : ''),
      projectId:
        import.meta.env.VITE_FIREBASE_PROJECT_ID ||
        (useEmulator ? 'demo-linguaflow' : ''),
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId:
        import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    };

    appInstance =
      getApps().length > 0 ? getApps()[0] : initializeApp(config);
    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);

    if (useEmulator && !emulatorsConnected) {
      connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', {
        disableWarnings: true,
      });
      connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080);
      emulatorsConnected = true;
    }
  }

  return { auth: authInstance!, db: dbInstance! };
}

function toMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number') return ts;
  return Date.now();
}

async function ensureUserProfile(
  db: Firestore,
  fbUser: FirebaseUser,
  preferredLanguage: string = DEFAULT_LANGUAGE,
  explicitDisplayName?: string,
): Promise<UserProfile> {
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const data = snap.data() as UserProfile;
    return {
      uid: fbUser.uid,
      email: data.email || fbUser.email || '',
      displayName: data.displayName || fbUser.displayName || 'User',
      photoURL: data.photoURL ?? fbUser.photoURL ?? null,
      preferredLanguage: data.preferredLanguage || DEFAULT_LANGUAGE,
    };
  }

  const profile: UserProfile = {
    uid: fbUser.uid,
    email: (fbUser.email || '').toLowerCase(),
    displayName:
      explicitDisplayName?.trim() ||
      fbUser.displayName ||
      fbUser.email?.split('@')[0] ||
      'User',
    photoURL: fbUser.photoURL ?? null,
    preferredLanguage: resolveSupportedLanguage(preferredLanguage),
  };

  await setDoc(userRef, {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return profile;
}

export function createFirebaseBackend(): ChatBackend {
  return {
    mode: 'firebase',

    subscribeAuth(callback) {
      const { auth, db } = getFirebaseServices();
      let unsubUserDoc: (() => void) | null = null;

      const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
        if (unsubUserDoc) {
          unsubUserDoc();
          unsubUserDoc = null;
        }
        if (!fbUser) {
          callback(null);
          return;
        }
        try {
          const initial = await ensureUserProfile(db, fbUser);
          callback(initial);

          unsubUserDoc = onSnapshot(doc(db, 'users', fbUser.uid), (snap) => {
            if (snap.exists()) {
              const data = snap.data() as UserProfile;
              callback({
                uid: fbUser.uid,
                email: data.email || fbUser.email || '',
                displayName: data.displayName || fbUser.displayName || 'User',
                photoURL: data.photoURL ?? fbUser.photoURL ?? null,
                preferredLanguage: data.preferredLanguage || DEFAULT_LANGUAGE,
              });
            }
          });
        } catch {
          callback(null);
        }
      });

      return () => {
        unsubAuth();
        if (unsubUserDoc) unsubUserDoc();
      };
    },

    async signUpWithEmail({ email, password, displayName, preferredLanguage }) {
      const { auth, db } = getFirebaseServices();
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
      return ensureUserProfile(
        db,
        cred.user,
        preferredLanguage,
        displayName.trim(),
      );
    },

    async signInWithEmail(email, password) {
      const { auth, db } = getFirebaseServices();
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password,
      );
      return ensureUserProfile(db, cred.user);
    },

    async signInWithGoogle(preferredLanguage) {
      const { auth, db } = getFirebaseServices();
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      return ensureUserProfile(db, cred.user, preferredLanguage);
    },

    async signOut() {
      const { auth } = getFirebaseServices();
      await firebaseSignOut(auth);
    },

    async updatePreferredLanguage(uid, language) {
      const { db } = getFirebaseServices();
      await updateDoc(doc(db, 'users', uid), {
        preferredLanguage: language,
        updatedAt: serverTimestamp(),
      });
    },

    subscribeByokSettings(uid, callback) {
      const { db } = getFirebaseServices();
      const ref = doc(db, 'users', uid, 'private', 'settings');
      return onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) {
            callback({
              apiKey: '',
              model: DEFAULT_GEMINI_MODEL,
              autoTranslate: true,
            });
            return;
          }
          const data = snap.data();
          callback({
            apiKey: typeof data.apiKey === 'string' ? data.apiKey : '',
            model:
              typeof data.model === 'string' && data.model.trim()
                ? data.model
                : DEFAULT_GEMINI_MODEL,
            autoTranslate:
              typeof data.autoTranslate === 'boolean'
                ? data.autoTranslate
                : true,
          });
        },
        () => {
          callback({
            apiKey: '',
            model: DEFAULT_GEMINI_MODEL,
            autoTranslate: true,
          });
        },
      );
    },

    async saveByokSettings(uid, settings) {
      const { db } = getFirebaseServices();
      await setDoc(doc(db, 'users', uid, 'private', 'settings'), {
        apiKey: settings.apiKey.trim(),
        model: settings.model.trim() || DEFAULT_GEMINI_MODEL,
        autoTranslate: Boolean(settings.autoTranslate),
        updatedAt: serverTimestamp(),
      });
    },

    subscribeRooms(uid, callback, onError) {
      const { db } = getFirebaseServices();
      const q = query(
        collection(db, 'rooms'),
        where('memberIds', 'array-contains', uid),
        orderBy('updatedAt', 'desc'),
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const rooms: ChatRoom[] = snapshot.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ChatRoom, 'id'>),
          }));
          callback(rooms);
        },
        (err) => onError?.(err),
      );
    },

    subscribeMessages(roomId, callback, onError) {
      const { db } = getFirebaseServices();
      const q = query(
        collection(db, 'rooms', roomId, 'messages'),
        orderBy('createdAt', 'asc'),
        limit(200),
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const messages: ChatMessage[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              roomId,
              senderId: String(data.senderId ?? ''),
              senderName: String(data.senderName ?? 'User'),
              originalText: String(data.originalText ?? ''),
              sourceLanguage: String(data.sourceLanguage ?? 'auto'),
              createdAtMs: toMs(data.createdAt),
            };
          });
          callback(messages);
        },
        (err) => onError?.(err),
      );
    },

    async createDirectMessage(currentUser, targetEmail) {
      const { db } = getFirebaseServices();
      const normalized = targetEmail.trim().toLowerCase();
      if (normalized === currentUser.email.toLowerCase()) {
        throw new Error('不能和自己发起私聊 / Cannot start a DM with yourself');
      }

      const userSnap = await getDocs(
        query(collection(db, 'users'), where('email', '==', normalized), limit(1)),
      );
      if (userSnap.empty) {
        throw new Error('未找到该邮箱对应的用户 / No user found with that email');
      }

      const targetDoc = userSnap.docs[0];
      const targetUser = targetDoc.data() as UserProfile;
      const dmKey = makeDmKey(currentUser.uid, targetDoc.id);

      // Check existing DM
      const existingSnap = await getDocs(
        query(
          collection(db, 'rooms'),
          where('memberIds', 'array-contains', currentUser.uid),
          where('dmKey', '==', dmKey),
          limit(1),
        ),
      );
      if (!existingSnap.empty) {
        const d = existingSnap.docs[0];
        return { id: d.id, ...(d.data() as Omit<ChatRoom, 'id'>) };
      }

      const now = serverTimestamp();
      const roomPayload = {
        type: 'dm' as const,
        name: '',
        dmKey,
        inviteCode: null,
        memberIds: [currentUser.uid, targetDoc.id],
        members: {
          [currentUser.uid]: {
            displayName: currentUser.displayName,
            photoURL: currentUser.photoURL,
            role: 'owner' as const,
            joinedAt: now,
          },
          [targetDoc.id]: {
            displayName: targetUser.displayName || normalized,
            photoURL: targetUser.photoURL ?? null,
            role: 'member' as const,
            joinedAt: now,
          },
        },
        lastMessage: null,
        createdBy: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      };

      const docRef = await addDoc(collection(db, 'rooms'), roomPayload);
      return { id: docRef.id, ...roomPayload };
    },

    async createGroupRoom(currentUser, groupName, memberEmails = []) {
      const { db } = getFirebaseServices();
      const cleanName = groupName.trim();
      if (!cleanName) throw new Error('请输入群聊名称 / Group name is required');

      const now = serverTimestamp();
      const memberIds: string[] = [currentUser.uid];
      const members: ChatRoom['members'] = {
        [currentUser.uid]: {
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
          role: 'owner',
          joinedAt: now,
        },
      };

      const normalizedEmails = Array.from(
        new Set(
          memberEmails
            .map((e) => e.trim().toLowerCase())
            .filter((e) => e && e !== currentUser.email.toLowerCase()),
        ),
      );

      const missingEmails: string[] = [];
      for (const email of normalizedEmails) {
        const snap = await getDocs(
          query(collection(db, 'users'), where('email', '==', email), limit(1)),
        );
        if (snap.empty) {
          missingEmails.push(email);
          continue;
        }
        const targetDoc = snap.docs[0];
        const targetUser = targetDoc.data() as UserProfile;
        if (!memberIds.includes(targetDoc.id)) {
          memberIds.push(targetDoc.id);
          members[targetDoc.id] = {
            displayName: targetUser.displayName || email,
            photoURL: targetUser.photoURL ?? null,
            role: 'member',
            joinedAt: now,
          };
        }
      }

      if (missingEmails.length > 0) {
        throw new Error(
          `以下邮箱尚未注册 LinguaFlow：${missingEmails.join(', ')}`,
        );
      }

      const roomPayload = {
        type: 'group' as const,
        name: cleanName,
        dmKey: null,
        inviteCode: null,
        memberIds,
        ownerIds: [currentUser.uid],
        members,
        lastMessage: null,
        createdBy: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      };

      const roomRef = await addDoc(collection(db, 'rooms'), roomPayload);
      return { id: roomRef.id, ...roomPayload };
    },

    async addMemberToGroupByEmail(roomId, targetEmail) {
      const { db } = getFirebaseServices();
      const normalized = targetEmail.trim().toLowerCase();
      if (!normalized) {
        throw new Error('请输入对方注册邮箱');
      }

      const userSnap = await getDocs(
        query(collection(db, 'users'), where('email', '==', normalized), limit(1)),
      );
      if (userSnap.empty) {
        throw new Error('未找到该邮箱对应的注册用户');
      }

      const targetDoc = userSnap.docs[0];
      const targetUser = targetDoc.data() as UserProfile;
      const roomRef = doc(db, 'rooms', roomId);
      const roomSnap = await getDoc(roomRef);
      if (!roomSnap.exists()) {
        throw new Error('群聊不存在');
      }

      const roomData = roomSnap.data() as Omit<ChatRoom, 'id'>;
      if (roomData.memberIds.includes(targetDoc.id)) {
        throw new Error(`${targetUser.displayName || normalized} 已经在群聊中`);
      }

      const now = serverTimestamp();
      await updateDoc(roomRef, {
        memberIds: arrayUnion(targetDoc.id),
        [`members.${targetDoc.id}`]: {
          displayName: targetUser.displayName || normalized,
          photoURL: targetUser.photoURL ?? null,
          role: 'member',
          joinedAt: now,
        },
        updatedAt: now,
      });

      const updatedSnap = await getDoc(roomRef);
      return {
        id: updatedSnap.id,
        ...(updatedSnap.data() as Omit<ChatRoom, 'id'>),
      };
    },

    async removeGroupMember(roomId, currentUid, targetUid) {
      const { db } = getFirebaseServices();
      const roomRef = doc(db, 'rooms', roomId);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) throw new Error('Group not found');
      const room = snap.data() as Omit<ChatRoom, 'id'>;
      if (room.type !== 'group') throw new Error('Not a group room');

      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);

      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can remove members');
      }
      if (ownerIds.includes(targetUid)) {
        throw new Error('Owners cannot remove other owners');
      }
      if (!room.memberIds.includes(targetUid)) {
        throw new Error('User is not in this group');
      }

      await updateDoc(roomRef, {
        memberIds: arrayRemove(targetUid),
        [`members.${targetUid}`]: deleteField(),
        ownerIds,
        updatedAt: serverTimestamp(),
      });
    },

    async promoteGroupMemberToOwner(roomId, currentUid, targetUid) {
      const { db } = getFirebaseServices();
      const roomRef = doc(db, 'rooms', roomId);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) throw new Error('Group not found');
      const room = snap.data() as Omit<ChatRoom, 'id'>;
      if (room.type !== 'group') throw new Error('Not a group room');

      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);

      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can promote members');
      }
      if (!room.memberIds.includes(targetUid)) {
        throw new Error('User is not in this group');
      }
      if (ownerIds.includes(targetUid)) {
        return;
      }

      const nextOwnerIds = [...ownerIds, targetUid];
      await updateDoc(roomRef, {
        [`members.${targetUid}.role`]: 'owner',
        ownerIds: nextOwnerIds,
        updatedAt: serverTimestamp(),
      });
    },

    async demoteSelfToMember(roomId, currentUid) {
      const { db } = getFirebaseServices();
      const roomRef = doc(db, 'rooms', roomId);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) throw new Error('Group not found');
      const room = snap.data() as Omit<ChatRoom, 'id'>;
      if (room.type !== 'group') throw new Error('Not a group room');

      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);

      if (!ownerIds.includes(currentUid)) {
        throw new Error('You are not an owner');
      }
      if (ownerIds.length <= 1) {
        throw new Error('Cannot step down as the only owner');
      }

      const nextOwnerIds = ownerIds.filter((uid) => uid !== currentUid);
      await updateDoc(roomRef, {
        [`members.${currentUid}.role`]: 'member',
        ownerIds: nextOwnerIds,
        updatedAt: serverTimestamp(),
      });
    },

    async deleteGroupRoom(roomId, currentUid) {
      const { db } = getFirebaseServices();
      const roomRef = doc(db, 'rooms', roomId);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) throw new Error('Group not found');
      const room = snap.data() as Omit<ChatRoom, 'id'>;
      if (room.type !== 'group') throw new Error('Not a group room');

      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);

      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can delete the group');
      }

      // Clean up messages subcollection in batches of 400 before deleting room
      const messagesCol = collection(db, 'rooms', roomId, 'messages');
      while (true) {
        const msgSnap = await getDocs(query(messagesCol, limit(400)));
        if (msgSnap.empty) break;
        const batch = writeBatch(db);
        for (const msgDoc of msgSnap.docs) {
          batch.delete(msgDoc.ref);
        }
        await batch.commit();
        if (msgSnap.size < 400) break;
      }

      await deleteDoc(roomRef);
    },

    async sendMessage({ roomId, sender, text }) {
      const { db } = getFirebaseServices();
      const trimmed = text.trim();
      if (!trimmed) return;

      const now = serverTimestamp();
      await addDoc(collection(db, 'rooms', roomId, 'messages'), {
        senderId: sender.uid,
        senderName: sender.displayName,
        originalText: trimmed,
        sourceLanguage: sender.preferredLanguage || 'auto',
        createdAt: now,
      });

      await updateDoc(doc(db, 'rooms', roomId), {
        lastMessage: {
          text: trimmed.slice(0, 140),
          senderId: sender.uid,
          senderName: sender.displayName,
          sourceLanguage: sender.preferredLanguage || 'auto',
          createdAt: now,
        },
        updatedAt: now,
      });
    },
  };
}
