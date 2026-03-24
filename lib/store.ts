import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, setDoc, getDoc, getDocs, collection, onSnapshot, query, where, deleteField } from 'firebase/firestore';
import { db } from './firebase';
import { Group, Member, Expense, Activity, Settlement, InviteCode } from './types';
import { markWrite } from './initRealtimeSync';
import { generateInviteCode } from './inviteUtils';

const generateId = () => Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

const AVATAR_COLORS = [
  '#EF4444', '#F97316', '#F59E0B', '#84CC16', '#22C55E',
  '#14B8A6', '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6',
];

const checkOnline = (): boolean => {
  const state = useStore.getState();
  if (!state.isOnline) {
    console.log('[Store] Offline - action not allowed');
    return false;
  }
  return true;
};

// Clean object to remove undefined values (Firebase doesn't accept undefined)
const cleanForFirebase = (obj: any): any => {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(cleanForFirebase);
  if (typeof obj === 'object') {
    const cleaned: any = {};
    Object.keys(obj).forEach(key => {
      if (obj[key] !== undefined) {
        cleaned[key] = cleanForFirebase(obj[key]);
      }
    });
    return cleaned;
  }
  return obj;
};

// Prepare group for Firebase - convert undefined deletedAt to deleteField()
const prepareGroupForFirebase = (group: Group): any => {
  const cleanGroup = cleanForFirebase({ ...group, updatedAt: Date.now() });
  // If deletedAt is not present (was undefined), explicitly delete it
  if (!('deletedAt' in group) || group.deletedAt === undefined) {
    cleanGroup.deletedAt = deleteField();
  }
  return cleanGroup;
};

// Write directly to Firebase
const writeGroupToFirebase = async (group: Group) => {
  if (!db) {
    console.log('[Firebase] db is not initialized!');
    return;
  }
  try {
    const groupRef = doc(db, 'groups', group.id);
    const cleanGroup = prepareGroupForFirebase(group);
    console.log('[Firebase] Writing group:', group.id, 'members:', cleanGroup.members?.length, 'deletedAt:', group.deletedAt);
    await setDoc(groupRef, cleanGroup, { merge: true });
    console.log('[Firebase] Written successfully:', group.id);
    markWrite(); // Tell realtime sync to skip next update
  } catch (e) {
    console.log('[Firebase] Write error:', e);
  }
};

interface StoreState {
  groups: Group[];
  activities: Activity[];
  userConfig: { joinedGroupIds: string[]; defaultUsername: string };
  defaultUsername: string;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  settings: { theme: 'dark' | 'light'; currency: string };
  joinedGroupIds: string[];
  
  // Actions
  loadGroups: () => Promise<void>;
  createGroup: (name: string, currency: string, memberNames: string[]) => Promise<string>;
  addExpense: (groupId: string, expenseData: Partial<Expense>) => Promise<void>;
  deleteExpense: (groupId: string, expenseId: string) => Promise<void>;
  updateExpense: (groupId: string, expenseId: string, updates: Partial<Expense>) => Promise<void>;
  addMember: (groupId: string, name: string) => Promise<void>;
  removeMember: (groupId: string, memberId: string) => Promise<void>;
  updateMember: (groupId: string, memberId: string, name: string) => Promise<void>;
  addSettlement: (groupId: string, settlement: Partial<Settlement>) => Promise<void>;
  joinGroupByInviteCode: (code: string, memberName: string) => Promise<boolean>;
  joinByRecoveryCode: (code: string, memberName: string) => Promise<boolean>;
  joinGroupWithCode: (groupId: string, code: string, memberName: string) => boolean;
  deleteGroup: (groupId: string) => Promise<void>;
  createInviteCode: (groupId: string) => Promise<void>;
  revokeInviteCode: (groupId: string) => Promise<void>;
  setDefaultUsername: (name: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setOnline: (online: boolean) => void;
  refreshGroups: () => Promise<void>;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
  groups: [],
  activities: [],
  userConfig: { joinedGroupIds: [], defaultUsername: '' },
  defaultUsername: '',
  isOnline: true,
  isSyncing: false,
  lastSyncTime: null,
  settings: { theme: 'dark', currency: 'EUR' },
  joinedGroupIds: [],

  loadGroups: async () => {
    console.log('[Store] Loading groups from Firebase...');
    set({ isSyncing: true });
    try {
      const snapshot = await getDocs(collection(db, 'groups'));
      const firebaseGroups = snapshot.docs.map(doc => doc.data() as Group);
      
      // Deduplicate by ID
      const seenIds = new Set<string>();
      const dedupedFirebase = firebaseGroups.filter(g => {
        if (seenIds.has(g.id)) return false;
        seenIds.add(g.id);
        return true;
      });
      
      // Merge with local state (keep newer versions)
      const currentGroups = get().groups;
      console.log('[Store] Local groups:', currentGroups.length, 'Firebase groups:', dedupedFirebase.length);
      
      const mergedMap = new Map<string, Group>();
      
      // Add local groups first
      currentGroups.forEach(g => mergedMap.set(g.id, g));
      
      // Merge with Firebase (Firebase wins if newer)
      dedupedFirebase.forEach(fg => {
        const local = mergedMap.get(fg.id);
        if (!local) {
          mergedMap.set(fg.id, fg);
        } else if ((fg.updatedAt || 0) >= (local.updatedAt || 0)) {
          mergedMap.set(fg.id, fg);
        }
      });
      
      const mergedGroups = Array.from(mergedMap.values());
      set({ groups: mergedGroups, isSyncing: false, lastSyncTime: Date.now() });
      console.log('[Store] Merged groups:', mergedGroups.length);
    } catch (e) {
      console.log('[Store] Load error:', e);
      set({ isSyncing: false });
    }
  },

  createGroup: async (name: string, currency: string, memberNames: string[]) => {
    if (!checkOnline()) return '';
    
    console.log('[Store] createGroup START:', name);
    
    const now = Date.now();
    const groupId = generateId();
    const inviteCode = generateInviteCode(10);
    const recoveryCode = generateInviteCode(12);
    
    const members: Member[] = memberNames.map(memberName => ({
      id: generateId(),
      name: memberName,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    }));
    
    const newGroup: Group = {
      id: groupId,
      name,
      currency,
      description: '',
      createdAt: now,
      updatedAt: now,
      syncedAt: now,
      recoveryCode,
      members,
      expenses: [],
      settlements: [],
      inviteCode: { 
        code: inviteCode, 
        createdAt: now,
        expiresAt: now + 365 * 24 * 60 * 60 * 1000,
        usageLimit: 10,
        usageCount: 0,
        isActive: true,
      },
    };
    
    console.log('[Store] New group created:', JSON.stringify(newGroup, null, 2));
    
    // Add optimistically to local state first
    set(state => {
      console.log('[Store] Adding group to local state. Current groups:', state.groups.length);
      const newState = {
        groups: [...state.groups, newGroup],
        userConfig: { ...state.userConfig, joinedGroupIds: [...state.userConfig.joinedGroupIds, groupId] },
        joinedGroupIds: [...state.joinedGroupIds, groupId],
      };
      console.log('[Store] New state will have', newState.groups.length, 'groups');
      return newState;
    });
    
    console.log('[Store] Group added locally. Now writing to Firebase...');
    
    // Then write to Firebase
    await writeGroupToFirebase(newGroup);
    
    console.log('[Store] createGroup DONE');
    return groupId;
  },

  addExpense: async (groupId: string, expenseData: Partial<Expense>) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const expense: Expense = {
      id: generateId(),
      description: expenseData.description || '',
      amount: expenseData.amount || 0,
      payerId: expenseData.payerId || '',
      splits: expenseData.splits || [],
      date: expenseData.date || now,
      category: expenseData.category || 'other',
      createdAt: now,
      updatedAt: now,
    };
    
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const updatedGroup: Group = {
      ...group,
      expenses: [expense, ...group.expenses],
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  deleteExpense: async (groupId: string, expenseId: string) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const updatedGroup: Group = {
      ...group,
      expenses: group.expenses.map(e => e.id === expenseId ? { ...e, deletedAt: now, updatedAt: now } : e),
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  updateExpense: async (groupId: string, expenseId: string, updates: Partial<Expense>) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const updatedGroup: Group = {
      ...group,
      expenses: group.expenses.map(e => e.id === expenseId ? { ...e, ...updates, updatedAt: now } : e),
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  addMember: async (groupId: string, name: string) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    // Check if there's a deleted member with this name - restore them FIRST
    const deletedMember = group.members.find(m => m.name.toLowerCase() === name.toLowerCase() && m.deletedAt);
    if (deletedMember) {
      console.log('[Store] Restoring deleted member:', name);
      const updatedGroup: Group = {
        ...group,
        members: group.members.map(m => m.id === deletedMember.id ? { ...m, deletedAt: undefined, updatedAt: now } : m),
        updatedAt: now,
      };
      await writeGroupToFirebase(updatedGroup);
      set(state => ({
        groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
      }));
      return;
    }
    
    // Check if active member with same name exists
    const existingMember = group.members.find(m => m.name.toLowerCase() === name.toLowerCase() && !m.deletedAt);
    if (existingMember) {
      console.log('[Store] Member with this name already exists');
      return;
    }
    
    const newMember: Member = {
      id: generateId(),
      name,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    };
    
    const updatedGroup: Group = {
      ...group,
      members: [...group.members, newMember],
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  removeMember: async (groupId: string, memberId: string) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) {
      console.log('[Store] removeMember: group not found', groupId);
      return;
    }
    
    console.log('[Store] removeMember: found group', groupId, 'member:', memberId);
    
    const updatedGroup: Group = {
      ...group,
      members: group.members.map(m => m.id === memberId ? { ...m, deletedAt: now, updatedAt: now } : m),
      updatedAt: now,
    };
    
    console.log('[Store] removeMember: updated group with deletedAt');
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  updateMember: async (groupId: string, memberId: string, name: string) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const updatedGroup: Group = {
      ...group,
      members: group.members.map(m => m.id === memberId ? { ...m, name, updatedAt: now } : m),
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  addSettlement: async (groupId: string, settlementData: Partial<Settlement>) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const settlement: Settlement = {
      id: generateId(),
      fromMemberId: settlementData.fromMemberId || '',
      toMemberId: settlementData.toMemberId || '',
      amount: settlementData.amount || 0,
      date: settlementData.date || now,
      createdAt: now,
      updatedAt: now,
    };
    
    const updatedGroup: Group = {
      ...group,
      settlements: [...group.settlements, settlement],
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  joinGroupByInviteCode: async (code: string, memberName: string) => {
    if (!checkOnline()) return false;
    
    // Normalize code: uppercase and remove dashes/spaces
    const normalizedCode = code.toUpperCase().replace(/[-\s]/g, '').trim();
    console.log('[Store] Joining group with code:', normalizedCode);
    
    try {
      // Query all groups and filter client-side (Firestore may need index for nested field query)
      const snapshot = await getDocs(collection(db, 'groups'));
      
      // Find group with matching invite code
      let foundGroup: Group | null = null;
      snapshot.forEach(doc => {
        const group = doc.data() as Group;
        const groupCode = group.inviteCode?.code?.toUpperCase().replace(/[-\s]/g, '');
        if (groupCode === normalizedCode) {
          foundGroup = group;
        }
      });
      
      if (!foundGroup) {
        console.log('[Store] No group found with code:', normalizedCode);
        return false;
      }
      
      const group = foundGroup;
      console.log('[Store] Found group:', group.name);
      
      if (!group.inviteCode?.isActive) {
        console.log('[Store] Invite code is not active');
        return false;
      }
      
      // Check if member exists and is active - if so, still allow join (different device)
      // Just update the existing member or add new one
      const existingMember = group.members.find(m => m.name.toLowerCase() === memberName.toLowerCase() && !m.deletedAt);
      const now = Date.now();
      
      let updatedGroup: Group;
      
      if (existingMember) {
        // Member exists on another device - restore group if deleted and update usage count
        console.log('[Store] Member name exists, allowing join from new device');
        updatedGroup = {
          ...group,
          deletedAt: undefined, // Restore group if it was soft-deleted
          inviteCode: group.inviteCode ? { ...group.inviteCode, usageCount: group.inviteCode.usageCount + 1 } : undefined,
          updatedAt: now,
        };
      } else {
        // Check for deleted member to restore
        const deletedMember = group.members.find(m => m.name.toLowerCase() === memberName.toLowerCase() && m.deletedAt);
        
        if (deletedMember) {
          // Restore deleted member
          console.log('[Store] Restoring deleted member');
          updatedGroup = {
            ...group,
            deletedAt: undefined, // Restore group if it was soft-deleted
            members: group.members.map(m => m.id === deletedMember.id ? { ...m, deletedAt: undefined, updatedAt: now } : m),
            inviteCode: group.inviteCode ? { ...group.inviteCode, usageCount: group.inviteCode.usageCount + 1 } : undefined,
            updatedAt: now,
          };
        } else {
          // Add new member
          console.log('[Store] Adding new member');
          const newMember: Member = {
            id: generateId(),
            name: memberName,
            avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
          };
          updatedGroup = {
            ...group,
            deletedAt: undefined, // Restore group if it was soft-deleted
            members: [...group.members, newMember],
            inviteCode: group.inviteCode ? { ...group.inviteCode, usageCount: group.inviteCode.usageCount + 1 } : undefined,
            updatedAt: now,
          };
        }
      }
      
      await writeGroupToFirebase(updatedGroup);
      set(state => {
        // Always update the group in state
        return {
          groups: [...state.groups.filter(g => g.id !== group.id), updatedGroup],
          userConfig: { ...state.userConfig, joinedGroupIds: [...state.userConfig.joinedGroupIds, group.id] },
          joinedGroupIds: [...state.joinedGroupIds, group.id],
        };
      });
      return true;
    } catch (e) {
      console.log('[Store] Join error:', e);
      return false;
    }
  },

  joinGroupWithCode: (groupId: string, code: string, memberName: string) => {
    const group = get().groups.find(g => g.id === groupId);
    if (!group || !group.inviteCode) return false;
    return group.inviteCode.code === code.toUpperCase() && group.inviteCode.isActive;
  },

  deleteGroup: async (groupId: string) => {
    if (!checkOnline()) return;
    
    const now = Date.now();
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    // Soft delete - mark as deleted but keep in Firebase
    const updatedGroup: Group = {
      ...group,
      deletedAt: now,
      updatedAt: now,
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.filter(g => g.id !== groupId),
      userConfig: { ...state.userConfig, joinedGroupIds: state.userConfig.joinedGroupIds.filter(id => id !== groupId) },
      joinedGroupIds: state.joinedGroupIds.filter(id => id !== groupId),
    }));
  },

  joinByRecoveryCode: async (code: string, memberName: string) => {
    if (!checkOnline()) return false;
    
    // Normalize code: uppercase and remove dashes/spaces
    const normalizedCode = code.toUpperCase().replace(/[-\s]/g, '').trim();
    console.log('[Store] Joining group with recovery code:', normalizedCode);
    
    try {
      console.log('[Store] Querying Firestore for all groups...');
      // Query all groups and filter client-side (Firestore may need index for recoveryCode query)
      const snapshot = await getDocs(collection(db, 'groups'));
      
      console.log('[Store] Total groups in Firebase:', snapshot.size);
      
      // Find group with matching recovery code (including soft-deleted groups)
      let foundGroup: Group | null = null;
      snapshot.forEach(doc => {
        const group = doc.data() as Group;
        const groupRecoveryCode = group.recoveryCode?.toUpperCase().replace(/[-\s]/g, '');
        console.log('[Store] Group:', group.name, 'recoveryCode:', group.recoveryCode, 'deletedAt:', group.deletedAt);
        if (groupRecoveryCode === normalizedCode) {
          foundGroup = group;
        }
      });
      
      if (!foundGroup) {
        console.log('[Store] No group found with recovery code:', normalizedCode);
        return false;
      }
      
      const group = foundGroup;
      console.log('[Store] Found group via recovery:', group.name);
      console.log('[Store] Group recoveryCode:', group.recoveryCode, 'Input:', normalizedCode);
      console.log('[Store] Match:', group.recoveryCode === normalizedCode);
      
      // Always restore the group when using recovery code - it's a deleted group
      const now = Date.now();
      
      // Check if member exists (including deleted)
      const existingMember = group.members.find(m => m.name.toLowerCase() === memberName.toLowerCase());
      let updatedGroup: Group;
      
      if (existingMember) {
        if (existingMember.deletedAt) {
          // Restore deleted member AND restore group
          console.log('[Store] Restoring deleted member and group');
          updatedGroup = {
            ...group,
            members: group.members.map(m => m.id === existingMember.id ? { ...m, deletedAt: undefined, updatedAt: now } : m),
            deletedAt: undefined, // Restore group
            updatedAt: now,
          };
        } else {
          // Member exists and is active - just restore the group
          console.log('[Store] Member exists, restoring group only');
          updatedGroup = {
            ...group,
            deletedAt: undefined, // Restore group
            updatedAt: now,
          };
        }
      } else {
        // Add new member AND restore group
        console.log('[Store] Adding new member and restoring group');
        const newMember: Member = {
          id: generateId(),
          name: memberName,
          avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        };
        
        updatedGroup = {
          ...group,
          members: [...group.members, newMember],
          deletedAt: undefined, // Restore group
          updatedAt: now,
        };
      }
      
      await writeGroupToFirebase(updatedGroup);
      console.log('[Store] Updated group with deletedAt:', updatedGroup.deletedAt);
      
      set(state => {
        // Always update the group - either add it or replace the old version
        const filteredGroups = state.groups.filter(g => g.id !== group.id);
        return {
          groups: [...filteredGroups, updatedGroup],
          userConfig: { ...state.userConfig, joinedGroupIds: [...state.userConfig.joinedGroupIds, group.id] },
          joinedGroupIds: [...state.joinedGroupIds, group.id],
        };
      });
      
      return true;
    } catch (e) {
      console.log('[Store] Join by recovery error:', e);
      return false;
    }
  },

  createInviteCode: async (groupId: string) => {
    if (!checkOnline()) return;
    
    const group = get().groups.find(g => g.id === groupId);
    if (!group) return;
    
    const newCode = generateInviteCode(10);
    const updatedGroup: Group = {
      ...group,
      inviteCode: {
        code: newCode,
        createdAt: Date.now(),
        expiresAt: Date.now() + 365 * 24 * 60 * 60 * 1000,
        usageLimit: 10,
        usageCount: 0,
        isActive: true,
      },
      updatedAt: Date.now(),
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  revokeInviteCode: async (groupId: string) => {
    if (!checkOnline()) return;
    
    const group = get().groups.find(g => g.id === groupId);
    if (!group || !group.inviteCode) return;
    
    const updatedGroup: Group = {
      ...group,
      inviteCode: { ...group.inviteCode, isActive: false },
      updatedAt: Date.now(),
    };
    
    await writeGroupToFirebase(updatedGroup);
    set(state => ({
      groups: state.groups.map(g => g.id === groupId ? updatedGroup : g),
    }));
  },

  setDefaultUsername: (name: string) => {
    set({ defaultUsername: name, userConfig: { ...get().userConfig, defaultUsername: name } });
  },

  setTheme: (theme: 'dark' | 'light') => {
    set(state => ({ settings: { ...state.settings, theme } }));
  },

  setOnline: (online: boolean) => {
    console.log('[Store] Setting online status:', online);
    set({ isOnline: online });
  },

  refreshGroups: async () => {
    console.log('[Store] Refreshing groups...');
    set({ isSyncing: true });
    try {
      const snapshot = await getDocs(collection(db, 'groups'));
      const groups = snapshot.docs.map(doc => doc.data() as Group);
      
      const seenIds = new Set<string>();
      const dedupedGroups = groups.filter(g => {
        if (seenIds.has(g.id)) return false;
        seenIds.add(g.id);
        return true;
      });
      
set({ groups: dedupedGroups, isSyncing: false });
      console.log('[Store] Refreshed, groups:', dedupedGroups.length);
    } catch (e) {
      console.log('[Store] Refresh error:', e);
      set({ isSyncing: false });
    }
  },
}),
{
  name: 'kount-storage',
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({
    groups: state.groups,
    userConfig: state.userConfig,
    defaultUsername: state.defaultUsername,
    settings: state.settings,
    joinedGroupIds: state.joinedGroupIds,
  }),
}
)
);
