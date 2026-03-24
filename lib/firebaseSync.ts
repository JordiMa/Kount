import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
} from 'firebase/firestore';
import { db } from './firebase';
import { Group, Member, Expense, Settlement } from './types';

// Clean object
const cleanObject = (obj: any): any => {
  if (Array.isArray(obj)) return obj.map(cleanObject);
  if (obj !== null && typeof obj === 'object') {
    const cleaned: any = {};
    for (const key in obj) {
      if (obj[key] !== undefined) cleaned[key] = cleanObject(obj[key]);
    }
    return cleaned;
  }
  return obj;
};

// Filter out soft-deleted items
const filterActive = <T extends { deletedAt?: number }>(items: T[]): T[] => 
  items.filter(item => !item.deletedAt);

// Compare timestamps - returns true if local is newer or equal
const isLocalNewerOrEqual = (local: { updatedAt?: number }, fb: { updatedAt?: number }): boolean => {
  const localTime = local?.updatedAt ?? 0;
  const fbTime = fb?.updatedAt ?? 0;
  return localTime >= fbTime;
};

// Merge expenses with timestamp logic - returns ALL items including deleted (for Firebase)
const mergeExpenses = (local: Expense[], fb: Expense[]): Expense[] => {
  const map = new Map<string, Expense>();
  
  // Add all local
  local.forEach(e => map.set(e.id, e));
  
  // Merge Firebase
  fb.forEach(fbExpense => {
    const localExpense = map.get(fbExpense.id);
    
    if (!localExpense) {
      // Only in Firebase - add if not deleted
      if (!fbExpense.deletedAt) {
        map.set(fbExpense.id, fbExpense);
      }
    } else {
      // In both - timestamp comparison
      if (localExpense.deletedAt && !fbExpense.deletedAt) {
        // Locally deleted, but exists in Firebase
        if (fbExpense.updatedAt > localExpense.updatedAt) {
          // Firebase is newer - restore locally
          map.set(fbExpense.id, fbExpense);
        }
        // Otherwise keep deleted locally
      } else if (!localExpense.deletedAt && fbExpense.deletedAt) {
        // Exists locally, deleted in Firebase
        if (localExpense.updatedAt > fbExpense.updatedAt) {
          // Local is newer - restore in Firebase by removing deletedAt
          map.set(fbExpense.id, { ...fbExpense, deletedAt: undefined });
        }
      } else if (!localExpense.deletedAt && !fbExpense.deletedAt) {
        // Both exist and active - keep most recent
        if (fbExpense.updatedAt > localExpense.updatedAt) {
          map.set(fbExpense.id, fbExpense);
        }
      }
      // If both deleted, keep as deleted
    }
  });
  
  // Return ALL items (including deleted) for Firebase sync
  return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
};

// Merge members with timestamp logic - returns ALL items including deleted
const mergeMembers = (local: Member[], fb: Member[]): Member[] => {
  const map = new Map<string, Member>();
  
  local.forEach(m => map.set(m.id, m));
  
  fb.forEach(fbMember => {
    const localMember = map.get(fbMember.id);
    
    if (!localMember) {
      if (!fbMember.deletedAt) map.set(fbMember.id, fbMember);
    } else {
      const fbTime = fbMember.updatedAt ?? 0;
      const localTime = localMember.updatedAt ?? 0;
      
      if (localMember.deletedAt && !fbMember.deletedAt) {
        if (fbTime > localTime) map.set(fbMember.id, fbMember);
      } else if (!localMember.deletedAt && fbMember.deletedAt) {
        if (localTime > fbTime) map.set(fbMember.id, { ...fbMember, deletedAt: undefined });
      } else if (!localMember.deletedAt && !fbMember.deletedAt) {
        if (fbTime > localTime) map.set(fbMember.id, fbMember);
      }
    }
  });
  
  return Array.from(map.values());
};

// Merge settlements - returns ALL items including deleted
const mergeSettlements = (local: Settlement[], fb: Settlement[]): Settlement[] => {
  const map = new Map<string, Settlement>();
  
  local.forEach(s => map.set(s.id, s));
  
  fb.forEach(fbSettlement => {
    const localSettlement = map.get(fbSettlement.id);
    
    if (!localSettlement) {
      if (!fbSettlement.deletedAt) map.set(fbSettlement.id, fbSettlement);
    } else {
      const fbTime = fbSettlement.updatedAt ?? 0;
      const localTime = localSettlement.updatedAt ?? 0;
      
      if (localSettlement.deletedAt && !fbSettlement.deletedAt) {
        if (fbTime > localTime) map.set(fbSettlement.id, fbSettlement);
      } else if (!localSettlement.deletedAt && fbSettlement.deletedAt) {
        if (localTime > fbTime) map.set(fbSettlement.id, { ...fbSettlement, deletedAt: undefined });
      } else if (!localSettlement.deletedAt && !fbSettlement.deletedAt) {
        if (fbTime > localTime) map.set(fbSettlement.id, fbSettlement);
      }
    }
  });
  
  return Array.from(map.values());
};

// Merge groups
const mergeGroups = (local: Group, fb: Group): Group => {
  return {
    ...fb,
    members: mergeMembers(local.members, fb.members),
    expenses: mergeExpenses(local.expenses, fb.expenses),
    settlements: mergeSettlements(local.settlements, fb.settlements),
    updatedAt: Math.max(local.updatedAt || 0, fb.updatedAt || 0),
    syncedAt: Date.now(),
  };
};

/**
 * Sync with intelligent timestamp-based merge
 * Returns merged group
 */
export const syncGroupWithMerge = async (localGroup: Group): Promise<Group | null> => {
  console.log('[Firebase] === SYNC START ===');
  console.log('[Firebase] Local:', localGroup.id, '- expenses:', localGroup.expenses?.length || 0);
  
  if (!db) {
    console.log('[Firebase] ERROR: Firestore not initialized');
    return null;
  }
  
  try {
    // 1. Pull from Firebase
    const groupRef = doc(db, 'groups', localGroup.id);
    const snapshot = await getDoc(groupRef);
    
    let fbGroup: Group | null = null;
    if (snapshot.exists()) {
      fbGroup = snapshot.data() as Group;
      console.log('[Firebase] Firebase:', localGroup.id, '- expenses:', fbGroup.expenses?.length || 0);
    } else {
      console.log('[Firebase] No Firebase data');
    }
    
    // 2. Merge with timestamp logic
    let merged: Group;
    if (!fbGroup) {
      merged = localGroup;
    } else {
      merged = mergeGroups(localGroup, fbGroup);
    }
    
    console.log('[Firebase] Merged - expenses:', merged.expenses.length);
    
    // 3. Push merged result
    const cleaned = cleanObject({ ...merged, updatedAt: Date.now() });
    await setDoc(groupRef, cleaned, { merge: true });
    console.log('[Firebase] === SYNC DONE ===');
    
    return merged;
  } catch (error) {
    console.log('[Firebase] ERROR:', error);
    return null;
  }
};

// Simple save (for initial create)
export const saveGroupToFirebase = async (group: Group): Promise<boolean> => {
  if (!db) return false;
  try {
    const groupRef = doc(db, 'groups', group.id);
    await setDoc(groupRef, cleanObject({ ...group, updatedAt: Date.now() }));
    return true;
  } catch (error) {
    console.log('[Firebase] saveGroupToFirebase error:', error);
    return false;
  }
};

// Get all groups from Firebase
export const getAllGroupsFromFirebase = async (): Promise<Group[]> => {
  if (!db) return [];
  try {
    const snapshot = await getDocs(collection(db, 'groups'));
    return snapshot.docs.map(doc => doc.data() as Group);
  } catch (error) {
    console.log('[Firebase] getAllGroupsFromFirebase error:', error);
    return [];
  }
};
