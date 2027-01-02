import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_LANGUAGE,
  makeDmKey,
  type ByokSettings,
  type ChatMessage,
  type ChatRoom,
  type PendingGroupInvite,
  type UserProfile,
} from '@linguaflow/core';
import type { ChatBackend } from './backend';

const STORE_KEY = 'linguaflow:demo_db:v1';
const SESSION_KEY = 'linguaflow:demo_session_uid';
const CHANNEL_NAME = 'linguaflow-demo-sync';

interface DemoDb {
  users: Record<string, UserProfile>;
  userSettings?: Record<string, ByokSettings>;
  rooms: Record<string, ChatRoom>;
  messages: Record<string, ChatMessage[]>;
  pendingInvites?: Record<string, PendingGroupInvite>;
}

function seedDemoDb(): DemoDb {
  const now = Date.now();
  const alice: UserProfile = {
    uid: 'demo-alice',
    email: 'alice@demo.local',
    displayName: 'Alice (中文)',
    photoURL: null,
    preferredLanguage: 'zh-CN',
  };
  const bob: UserProfile = {
    uid: 'demo-bob',
    email: 'bob@demo.local',
    displayName: 'Bob (English)',
    photoURL: null,
    preferredLanguage: 'en',
  };
  const kenji: UserProfile = {
    uid: 'demo-kenji',
    email: 'kenji@demo.local',
    displayName: 'Kenji (日本語)',
    photoURL: null,
    preferredLanguage: 'ja',
  };

  const globalRoom: ChatRoom = {
    id: 'demo-global-group',
    type: 'group',
    name: 'Global Launch Squad',
    dmKey: null,
    inviteCode: 'DEMO26',
    memberIds: [alice.uid, bob.uid, kenji.uid],
    members: {
      [alice.uid]: {
        displayName: alice.displayName,
        photoURL: null,
        role: 'owner',
        joinedAt: now - 3600_000,
      },
      [bob.uid]: {
        displayName: bob.displayName,
        photoURL: null,
        role: 'member',
        joinedAt: now - 3500_000,
      },
      [kenji.uid]: {
        displayName: kenji.displayName,
        photoURL: null,
        role: 'member',
        joinedAt: now - 3400_000,
      },
    },
    lastMessage: {
      text: '来週のリリース準備は順調です！デザインもほぼ完成しました 🎉',
      senderId: kenji.uid,
      senderName: kenji.displayName,
      sourceLanguage: 'ja',
      createdAt: now - 60_000,
    },
    createdBy: alice.uid,
    createdAt: now - 3600_000,
    updatedAt: now - 60_000,
  };

  const messages: ChatMessage[] = [
    {
      id: 'm1',
      roomId: globalRoom.id,
      senderId: bob.uid,
      senderName: bob.displayName,
      originalText:
        'Hey team! Welcome to LinguaFlow — everyone can write in their own language here.',
      sourceLanguage: 'en',
      createdAtMs: now - 180_000,
    },
    {
      id: 'm2',
      roomId: globalRoom.id,
      senderId: alice.uid,
      senderName: alice.displayName,
      originalText:
        '太酷了！每个人在设置里填上自己的 Gemini API Key，就能按自己的母语实时看到大家的发言。',
      sourceLanguage: 'zh-CN',
      createdAtMs: now - 120_000,
    },
    {
      id: 'm3',
      roomId: globalRoom.id,
      senderId: kenji.uid,
      senderName: kenji.displayName,
      originalText:
        '来週のリリース準備は順調です！デザインもほぼ完成しました 🎉',
      sourceLanguage: 'ja',
      createdAtMs: now - 60_000,
    },
  ];

  return {
    users: {
      [alice.uid]: alice,
      [bob.uid]: bob,
      [kenji.uid]: kenji,
    },
    rooms: {
      [globalRoom.id]: globalRoom,
    },
    messages: {
      [globalRoom.id]: messages,
    },
  };
}

function readDb(): DemoDb {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const seeded = seedDemoDb();
      localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as DemoDb;
  } catch {
    return seedDemoDb();
  }
}

export function createDemoBackend(): ChatBackend {
  const listeners = new Set<() => void>();
  const channel =
    typeof BroadcastChannel !== 'undefined'
      ? new BroadcastChannel(CHANNEL_NAME)
      : null;

  const notifyAll = () => {
    for (const fn of listeners) fn();
  };

  const writeDb = (db: DemoDb) => {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
    notifyAll();
    channel?.postMessage({ type: 'sync' });
  };

  if (channel) {
    channel.onmessage = () => notifyAll();
  }

  const getCurrentUid = () => sessionStorage.getItem(SESSION_KEY);
  const setCurrentUid = (uid: string | null) => {
    if (uid) sessionStorage.setItem(SESSION_KEY, uid);
    else sessionStorage.removeItem(SESSION_KEY);
    notifyAll();
  };

  return {
    mode: 'demo',

    subscribeAuth(callback) {
      const emit = () => {
        const uid = getCurrentUid();
        const db = readDb();
        callback(uid ? db.users[uid] ?? null : null);
      };
      listeners.add(emit);
      emit();
      return () => listeners.delete(emit);
    },

    async signUpWithEmail({ email, displayName, preferredLanguage }) {
      const db = readDb();
      const normalized = email.trim().toLowerCase();
      const existing = Object.values(db.users).find(
        (u) => u.email.toLowerCase() === normalized,
      );
      if (existing) {
        setCurrentUid(existing.uid);
        return existing;
      }
      const uid = `demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const user: UserProfile = {
        uid,
        email: normalized,
        displayName: displayName.trim() || normalized.split('@')[0],
        photoURL: null,
        preferredLanguage: preferredLanguage || DEFAULT_LANGUAGE,
      };
      db.users[uid] = user;
      // Auto-add new demo users to the global demo room for instant testing
      const demoRoom = db.rooms['demo-global-group'];
      if (demoRoom && !demoRoom.memberIds.includes(uid)) {
        demoRoom.memberIds.push(uid);
        demoRoom.members[uid] = {
          displayName: user.displayName,
          photoURL: null,
          role: 'member',
          joinedAt: Date.now(),
        };
      }
      // Auto-claim any pending group invites for this email
      if (db.pendingInvites) {
        for (const [id, invite] of Object.entries(db.pendingInvites)) {
          if (invite.email.toLowerCase() === normalized) {
            const room = db.rooms[invite.roomId];
            if (room && !room.memberIds.includes(uid)) {
              room.memberIds.push(uid);
              room.members[uid] = {
                displayName: user.displayName,
                photoURL: null,
                role: 'member',
                joinedAt: Date.now(),
              };
              room.updatedAt = Date.now();
            }
            delete db.pendingInvites[id];
          }
        }
      }
      writeDb(db);
      setCurrentUid(uid);
      return user;
    },

    async signInWithEmail(email) {
      const db = readDb();
      const normalized = email.trim().toLowerCase();
      const found = Object.values(db.users).find(
        (u) => u.email.toLowerCase() === normalized,
      );
      if (!found) {
        throw new Error(
          'Demo 模式下未找到该邮箱（可用 alice@demo.local / bob@demo.local / kenji@demo.local 或直接注册）',
        );
      }
      setCurrentUid(found.uid);
      return found;
    },

    async signInWithGoogle(preferredLanguage) {
      // Quick demo login as Alice
      const db = readDb();
      const alice = db.users['demo-alice'];
      if (alice) {
        if (preferredLanguage) {
          alice.preferredLanguage = preferredLanguage;
          writeDb(db);
        }
        setCurrentUid(alice.uid);
        return alice;
      }
      return this.signUpWithEmail({
        email: 'alice@demo.local',
        password: 'demo',
        displayName: 'Alice',
        preferredLanguage,
      });
    },

    async signOut() {
      setCurrentUid(null);
    },

    async updatePreferredLanguage(uid, language) {
      const db = readDb();
      if (db.users[uid]) {
        db.users[uid].preferredLanguage = language;
        writeDb(db);
      }
    },

    subscribeByokSettings(uid, callback) {
      const emit = () => {
        const db = readDb();
        const saved = db.userSettings?.[uid];
        callback(
          saved ?? {
            apiKey: '',
            model: DEFAULT_GEMINI_MODEL,
            autoTranslate: true,
          },
        );
      };
      listeners.add(emit);
      emit();
      return () => listeners.delete(emit);
    },

    async saveByokSettings(uid, settings) {
      const db = readDb();
      if (!db.userSettings) db.userSettings = {};
      db.userSettings[uid] = {
        apiKey: settings.apiKey.trim(),
        model: settings.model.trim() || DEFAULT_GEMINI_MODEL,
        autoTranslate: Boolean(settings.autoTranslate),
      };
      writeDb(db);
    },

    subscribeRooms(uid, callback) {
      const emit = () => {
        const db = readDb();
        const rooms = Object.values(db.rooms)
          .filter((r) => r.memberIds.includes(uid))
          .sort((a, b) => Number(b.updatedAt ?? 0) - Number(a.updatedAt ?? 0));
        callback(rooms);
      };
      listeners.add(emit);
      emit();
      return () => listeners.delete(emit);
    },

    subscribeMessages(roomId, callback) {
      const emit = () => {
        const db = readDb();
        callback([...(db.messages[roomId] ?? [])]);
      };
      listeners.add(emit);
      emit();
      return () => listeners.delete(emit);
    },

    async createDirectMessage(currentUser, targetEmail) {
      const db = readDb();
      const normalized = targetEmail.trim().toLowerCase();
      const target = Object.values(db.users).find(
        (u) => u.email.toLowerCase() === normalized,
      );
      if (!target) {
        throw new Error(
          '未找到该用户。Demo 预设账号：alice@demo.local, bob@demo.local, kenji@demo.local',
        );
      }
      if (target.uid === currentUser.uid) {
        throw new Error('不能和自己发起私聊');
      }
      const dmKey = makeDmKey(currentUser.uid, target.uid);
      const existing = Object.values(db.rooms).find((r) => r.dmKey === dmKey);
      if (existing) return existing;

      const now = Date.now();
      const room: ChatRoom = {
        id: `dm-${now}`,
        type: 'dm',
        name: '',
        dmKey,
        inviteCode: null,
        memberIds: [currentUser.uid, target.uid],
        members: {
          [currentUser.uid]: {
            displayName: currentUser.displayName,
            photoURL: null,
            role: 'owner',
            joinedAt: now,
          },
          [target.uid]: {
            displayName: target.displayName,
            photoURL: null,
            role: 'member',
            joinedAt: now,
          },
        },
        lastMessage: null,
        createdBy: currentUser.uid,
        createdAt: now,
        updatedAt: now,
      };
      db.rooms[room.id] = room;
      db.messages[room.id] = [];
      writeDb(db);
      return room;
    },

    async createGroupRoom(currentUser, groupName, memberEmails = []) {
      const db = readDb();
      const cleanName = groupName.trim();
      if (!cleanName) throw new Error('请输入群聊名称');
      const now = Date.now();
      const memberIds: string[] = [currentUser.uid];
      const members: ChatRoom['members'] = {
        [currentUser.uid]: {
          displayName: currentUser.displayName,
          photoURL: null,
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
      const pendingEmails: string[] = [];
      for (const email of normalizedEmails) {
        const target = Object.values(db.users).find(
          (u) => u.email.toLowerCase() === email,
        );
        if (!target) {
          pendingEmails.push(email);
          continue;
        }
        if (!memberIds.includes(target.uid)) {
          memberIds.push(target.uid);
          members[target.uid] = {
            displayName: target.displayName,
            photoURL: null,
            role: 'member',
            joinedAt: now,
          };
        }
      }

      const room: ChatRoom = {
        id: `grp-${now}`,
        type: 'group',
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
      db.rooms[room.id] = room;
      db.messages[room.id] = [];

      if (!db.pendingInvites) db.pendingInvites = {};
      for (const email of pendingEmails) {
        const id = `${room.id}_${email}`;
        db.pendingInvites[id] = {
          id,
          roomId: room.id,
          groupName: cleanName,
          email,
          invitedByUid: currentUser.uid,
          invitedByName: currentUser.displayName,
          createdAt: now,
        };
      }

      writeDb(db);
      return { room, pendingEmails };
    },

    async addMemberToGroupByEmail(roomId, currentUser, targetEmail) {
      const db = readDb();
      const normalized = targetEmail.trim().toLowerCase();
      const room = db.rooms[roomId];
      if (!room) throw new Error('群聊不存在');

      const target = Object.values(db.users).find(
        (u) => u.email.toLowerCase() === normalized,
      );
      if (!target) {
        if (!db.pendingInvites) db.pendingInvites = {};
        const id = `${roomId}_${normalized}`;
        db.pendingInvites[id] = {
          id,
          roomId,
          groupName: room.name || 'LinguaFlow Group',
          email: normalized,
          invitedByUid: currentUser.uid,
          invitedByName: currentUser.displayName,
          createdAt: Date.now(),
        };
        writeDb(db);
        return {
          status: 'pending_registration',
          email: normalized,
          groupName: room.name || 'LinguaFlow Group',
          roomId,
        };
      }
      if (room.memberIds.includes(target.uid)) {
        throw new Error(`${target.displayName} 已经在群聊中`);
      }
      room.memberIds.push(target.uid);
      room.members[target.uid] = {
        displayName: target.displayName,
        photoURL: null,
        role: 'member',
        joinedAt: Date.now(),
      };
      room.updatedAt = Date.now();
      writeDb(db);
      return {
        status: 'added',
        email: normalized,
        groupName: room.name || 'LinguaFlow Group',
        roomId,
      };
    },

    subscribePendingInvites(roomId, callback) {
      const emit = () => {
        const db = readDb();
        const list = Object.values(db.pendingInvites ?? {}).filter(
          (i) => i.roomId === roomId,
        );
        callback(list);
      };
      listeners.add(emit);
      emit();
      return () => listeners.delete(emit);
    },

    async cancelPendingInvite(inviteId) {
      const db = readDb();
      if (db.pendingInvites && db.pendingInvites[inviteId]) {
        delete db.pendingInvites[inviteId];
        writeDb(db);
      }
    },

    async removeGroupMember(roomId, currentUid, targetUid) {
      const db = readDb();
      const room = db.rooms[roomId];
      if (!room || room.type !== 'group') throw new Error('Group not found');
      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);
      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can remove members');
      }
      if (ownerIds.includes(targetUid)) {
        throw new Error('Owners cannot remove other owners');
      }
      room.memberIds = room.memberIds.filter((uid) => uid !== targetUid);
      delete room.members[targetUid];
      room.ownerIds = ownerIds;
      room.updatedAt = Date.now();
      writeDb(db);
    },

    async promoteGroupMemberToOwner(roomId, currentUid, targetUid) {
      const db = readDb();
      const room = db.rooms[roomId];
      if (!room || room.type !== 'group') throw new Error('Group not found');
      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);
      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can promote members');
      }
      if (room.members[targetUid]) {
        room.members[targetUid].role = 'owner';
        room.ownerIds = Array.from(new Set([...ownerIds, targetUid]));
        room.updatedAt = Date.now();
        writeDb(db);
      }
    },

    async demoteSelfToMember(roomId, currentUid) {
      const db = readDb();
      const room = db.rooms[roomId];
      if (!room || room.type !== 'group') throw new Error('Group not found');
      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);
      if (!ownerIds.includes(currentUid)) {
        throw new Error('You are not an owner');
      }
      if (ownerIds.length <= 1) {
        throw new Error('Cannot step down as the only owner');
      }
      if (room.members[currentUid]) {
        room.members[currentUid].role = 'member';
        room.ownerIds = ownerIds.filter((uid) => uid !== currentUid);
        room.updatedAt = Date.now();
        writeDb(db);
      }
    },

    async deleteGroupRoom(roomId, currentUid) {
      const db = readDb();
      const room = db.rooms[roomId];
      if (!room || room.type !== 'group') throw new Error('Group not found');
      const ownerIds = Object.entries(room.members ?? {})
        .filter(([, info]) => info.role === 'owner')
        .map(([uid]) => uid);
      if (!ownerIds.includes(currentUid)) {
        throw new Error('Only group owners can delete the group');
      }
      delete db.messages[roomId];
      delete db.rooms[roomId];
      writeDb(db);
    },

    async sendMessage({ roomId, sender, text, imageDataUrl }) {
      const trimmed = text.trim();
      const cleanImage = imageDataUrl?.trim() || null;
      if (!trimmed && !cleanImage) return;
      const db = readDb();
      const room = db.rooms[roomId];
      if (!room) return;
      const now = Date.now();
      const msg: ChatMessage = {
        id: `msg-${now}-${Math.random().toString(36).slice(2, 6)}`,
        roomId,
        senderId: sender.uid,
        senderName: sender.displayName,
        originalText: trimmed,
        imageDataUrl: cleanImage,
        sourceLanguage: sender.preferredLanguage || 'auto',
        createdAtMs: now,
      };
      if (!db.messages[roomId]) db.messages[roomId] = [];
      db.messages[roomId].push(msg);
      room.lastMessage = {
        text: trimmed
          ? cleanImage
            ? `📷 ${trimmed}`.slice(0, 140)
            : trimmed.slice(0, 140)
          : '📷 [Image]',
        senderId: sender.uid,
        senderName: sender.displayName,
        sourceLanguage: sender.preferredLanguage || 'auto',
        createdAt: now,
      };
      room.updatedAt = now;
      writeDb(db);
    },
  };
}
