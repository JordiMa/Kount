import {
  doc,
  collection,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  Firestore,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { Group, Expense, Settlement, Activity } from './types';
import { SyncQueueItem } from './types';

interface SyncResult {
  success: boolean;
  error?: string;
  syncedAt?: number;
}

const COLLECTIONS = {
  USERS: 'users',
  GROUPS: 'groups',
  EXPENSES: 'expenses',
  SETTLEMENTS: 'settlements',
  ACTIVITIES: 'activities',
};

/**
 * Initialize user document in Firestore
 */
export const initializeUser = async (userId: string): Promise<SyncResult> => {
  try {
    console.log('[Firebase] Initializing user:', userId);
    const userRef = doc(db as Firestore, COLLECTIONS.USERS, userId);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      console.log('[Firebase] Creating new user document');
      await setDoc(userRef, {
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        lastSyncAt: null,
      });
    } else {
      console.log('[Firebase] User document already exists');
    }
    
    return { success: true };
  } catch (error) {
    const errorMsg = `Failed to initialize user: ${error instanceof Error ? error.message : 'Unknown error'}`;
    console.error('[Firebase]', errorMsg);
    return {
      success: false,
      error: errorMsg,
    };
  }
};

/**
 * Sync a single group to Firestore
 */
export const syncGroup = async (userId: string, group: Group): Promise<SyncResult> => {
  try {
    const userGroupRef = doc(db as Firestore, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS, group.id);
    const groupData = {
      ...group,
      updatedAt: Timestamp.fromDate(new Date(group.updatedAt)),
      createdAt: Timestamp.fromDate(new Date(group.createdAt)),
      syncedAt: Timestamp.now(),
    };
    
    await setDoc(userGroupRef, groupData);
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: `Failed to sync group: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Sync all expenses for a group
 */
export const syncExpenses = async (userId: string, groupId: string, expenses: Expense[]): Promise<SyncResult> => {
  try {
    // Delete all existing expenses for this group first (for clean sync)
    const userExpensesRef = collection(db as Firestore, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS, groupId, COLLECTIONS.EXPENSES);
    const expenseSnapshots = await getDocs(userExpensesRef);
    
    for (const snapshot of expenseSnapshots.docs) {
      await deleteDoc(snapshot.ref);
    }
    
    // Add all expenses
    for (const expense of expenses) {
      const expenseRef = doc(userExpensesRef, expense.id);
      const expenseData = {
        ...expense,
        date: Timestamp.fromDate(new Date(expense.date)),
        updatedAt: Timestamp.fromDate(new Date(expense.updatedAt)),
        createdAt: Timestamp.fromDate(new Date(expense.createdAt)),
      };
      await setDoc(expenseRef, expenseData);
    }
    
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: `Failed to sync expenses: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Sync settlements for a group
 */
export const syncSettlements = async (userId: string, groupId: string, settlements: Settlement[]): Promise<SyncResult> => {
  try {
    const userSettlementsRef = collection(db as Firestore, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS, groupId, COLLECTIONS.SETTLEMENTS);
    
    // Delete all existing settlements for clean sync
    const settlementSnapshots = await getDocs(userSettlementsRef);
    for (const snapshot of settlementSnapshots.docs) {
      await deleteDoc(snapshot.ref);
    }
    
    // Add all settlements
    for (const settlement of settlements) {
      const settlementRef = doc(userSettlementsRef, settlement.id);
      const settlementData = {
        ...settlement,
        date: Timestamp.fromDate(new Date(settlement.date)),
      };
      await setDoc(settlementRef, settlementData);
    }
    
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: `Failed to sync settlements: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Sync activity log
 */
export const syncActivities = async (userId: string, activities: Activity[]): Promise<SyncResult> => {
  try {
    const userActivitiesRef = collection(db as Firestore, COLLECTIONS.USERS, userId, COLLECTIONS.ACTIVITIES);
    
    // Keep only recent activities (last 100) to avoid unbounded growth
    const recentActivities = activities.slice(0, 100);
    
    // Delete all existing activities for clean sync
    const activitySnapshots = await getDocs(userActivitiesRef);
    for (const snapshot of activitySnapshots.docs) {
      await deleteDoc(snapshot.ref);
    }
    
    // Add all activities
    for (const activity of recentActivities) {
      const activityRef = doc(userActivitiesRef, activity.id);
      const activityData = {
        ...activity,
        timestamp: Timestamp.fromDate(new Date(activity.timestamp)),
      };
      await setDoc(activityRef, activityData);
    }
    
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: `Failed to sync activities: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Pull all groups from Firestore for the current user
 */
export const pullGroups = async (userId: string): Promise<Group[] | null> => {
  try {
    const userGroupsRef = collection(db as Firestore, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS);
    const groupSnapshots = await getDocs(userGroupsRef);
    
    const groups = await Promise.all(
      groupSnapshots.docs.map(async (doc) => {
        const groupData = doc.data();
        
        // Pull expenses for this group
        const expensesRef = collection(db, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS, doc.id, COLLECTIONS.EXPENSES);
        const expenseSnapshots = await getDocs(expensesRef);
        const expenses = expenseSnapshots.docs.map(expenseDoc => ({
          ...expenseDoc.data() as Expense,
          date: (expenseDoc.data().date as Timestamp).toMillis(),
          createdAt: (expenseDoc.data().createdAt as Timestamp).toMillis(),
          updatedAt: (expenseDoc.data().updatedAt as Timestamp).toMillis(),
        }));
        
        // Pull settlements for this group
        const settlementsRef = collection(db, COLLECTIONS.USERS, userId, COLLECTIONS.GROUPS, doc.id, COLLECTIONS.SETTLEMENTS);
        const settlementSnapshots = await getDocs(settlementsRef);
        const settlements = settlementSnapshots.docs.map(settlementDoc => ({
          ...settlementDoc.data() as Settlement,
          date: (settlementDoc.data().date as Timestamp).toMillis(),
        }));
        
        return {
          ...groupData,
          id: doc.id,
          expenses,
          settlements,
          createdAt: (groupData.createdAt as Timestamp).toMillis(),
          updatedAt: (groupData.updatedAt as Timestamp).toMillis(),
          syncedAt: (groupData.syncedAt as Timestamp).toMillis(),
        } as Group;
      })
    );
    
    return groups;
  } catch (error) {
    console.error('Error pulling groups:', error);
    return null;
  }
};

/**
 * Sync queue item to Firestore
 */
export const processSyncQueueItem = async (userId: string, item: SyncQueueItem): Promise<SyncResult> => {
  try {
    // This is a simplified implementation
    // In a production app, you'd store the sync queue and process it later
    // For now, we'll just acknowledge it
    
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    return {
      success: false,
      error: `Failed to process sync item: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Full sync: Push local data to Firestore and pull remote changes
 */
export const fullSync = async (
  userId: string,
  groups: Group[],
  activities: Activity[]
): Promise<SyncResult> => {
  try {
    console.log('[Firebase] Starting full sync for user:', userId);
    console.log('[Firebase] Groups to sync:', groups.length, 'Activities:', activities.length);
    
    // Initialize user if needed
    const initResult = await initializeUser(userId);
    if (!initResult.success) {
      throw new Error(initResult.error);
    }
    
    // Sync all groups with their expenses and settlements
    for (const group of groups) {
      console.log('[Firebase] Syncing group:', group.id, group.name);
      await syncGroup(userId, group);
      await syncExpenses(userId, group.id, group.expenses);
      await syncSettlements(userId, group.id, group.settlements);
    }
    
    // Sync activities
    console.log('[Firebase] Syncing activities:', activities.length);
    await syncActivities(userId, activities);
    
    console.log('[Firebase] Full sync completed successfully');
    return { success: true, syncedAt: Date.now() };
  } catch (error) {
    const errorMsg = `Full sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
    console.error('[Firebase]', errorMsg, error);
    return {
      success: false,
      error: errorMsg,
    };
  }
};
