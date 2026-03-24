import { onSnapshot, collection } from 'firebase/firestore';
import { db } from './firebase';
import { Group } from './types';

let unsubscribe: (() => void) | null = null;
let deletedGroupIds: string[] = [];

/**
 * Set deleted group IDs (called from the hook)
 */
export const setDeletedGroupIds = (ids: string[]) => {
  deletedGroupIds = ids;
};

/**
 * Subscribe to all groups in real-time
 */
export const subscribeToGroups = (callback: (groups: Group[]) => void): (() => void) => {
  try {
    console.log('[RealtimeSync] Subscribing to groups collection...');
    
    if (!db) {
      console.error('[RealtimeSync] Firestore not initialized');
      return () => {};
    }

    const groupsRef = collection(db, 'groups');
    
    unsubscribe = onSnapshot(groupsRef, (snapshot) => {
      const groups: Group[] = [];
      snapshot.forEach(doc => {
        groups.push(doc.data() as Group);
      });
      
      // Filter out deleted groups
      const filteredGroups = groups.filter(g => !deletedGroupIds.includes(g.id));
      
      console.log('[RealtimeSync] Groups updated:', filteredGroups.length, '(filtered)');
      callback(filteredGroups);
    }, (error) => {
      console.error('[RealtimeSync] Error subscribing to groups:', error);
    });

    return unsubscribe;
  } catch (error) {
    console.error('[RealtimeSync] Error setting up subscription:', error);
    return () => {};
  }
};

/**
 * Unsubscribe from real-time updates
 */
export const unsubscribeFromGroups = () => {
  if (unsubscribe) {
    console.log('[RealtimeSync] Unsubscribing from groups');
    unsubscribe();
    unsubscribe = null;
  }
};
