import { useStore } from './store';
import { onSnapshot, collection } from 'firebase/firestore';
import { db } from './firebase';
import { Group } from './types';

let isInitialized = false;
let unsubscribe: (() => void) | null = null;

export const enableFirebaseSync = (joinedGroupIds: string[]) => {
  console.log('[RealtimeSync] Enabled for groups:', joinedGroupIds);
};

export const markWrite = () => {
  // No longer needed - we use updatedAt for conflict resolution
};

export const initRealtimeSync = () => {
  if (isInitialized) {
    console.log('[RealtimeSync] Already initialized');
    return;
  }

  console.log('[RealtimeSync] Initializing...');
  isInitialized = true;
  
  unsubscribe = onSnapshot(collection(db, 'groups'), (snapshot) => {
    console.log('[RealtimeSync] ========== SNAPSHOT RECEIVED ==========');
    console.log('[RealtimeSync] Snapshot size:', snapshot.size);
    console.log('[RealtimeSync] Snapshot metadata:', snapshot.metadata.fromCache, snapshot.metadata.hasPendingWrites);
    
    const firebaseGroups: Group[] = [];
    const seenIds = new Set<string>();
    
    snapshot.forEach(doc => {
      const group = doc.data() as Group;
      console.log('[RealtimeSync] Doc:', doc.id, '->', group.name, 'deletedAt:', group.deletedAt);
      if (!seenIds.has(group.id)) {
        seenIds.add(group.id);
        firebaseGroups.push(group);
      }
    });
    
    console.log('[RealtimeSync] Firebase groups count:', firebaseGroups.length);
    
    const currentGroups = useStore.getState().groups;
    console.log('[RealtimeSync] Current local groups count:', currentGroups.length);
    
    // Merge: Firebase wins if updatedAt is newer
    const mergedMap = new Map<string, Group>();
    
    // Add all current local groups
    currentGroups.forEach(g => mergedMap.set(g.id, g));
    
    // Merge with Firebase groups (Firebase wins on conflicts)
    firebaseGroups.forEach(firebaseGroup => {
      const localGroup = mergedMap.get(firebaseGroup.id);
      
      if (!localGroup) {
        console.log('[RealtimeSync] -> Adding new group from Firebase:', firebaseGroup.name);
        mergedMap.set(firebaseGroup.id, firebaseGroup);
      } else if ((firebaseGroup.updatedAt || 0) >= (localGroup.updatedAt || 0)) {
        console.log('[RealtimeSync] -> Updating group from Firebase:', firebaseGroup.name);
        mergedMap.set(firebaseGroup.id, firebaseGroup);
      } else {
        console.log('[RealtimeSync] -> Keeping local version:', localGroup.name);
      }
    });
    
    const mergedGroups = Array.from(mergedMap.values());
    console.log('[RealtimeSync] Final merged groups count:', mergedGroups.length);
    console.log('[RealtimeSync] Groups:', mergedGroups.map(g => g.name).join(', '));
    
    useStore.setState({ groups: mergedGroups });
    console.log('[RealtimeSync] ========== SNAPSHOT DONE ==========');
  }, (error) => {
    console.log('[RealtimeSync] ERROR:', error);
  });
};

export const stopRealtimeSync = () => {
  if (unsubscribe) {
    console.log('[RealtimeSync] Stopping...');
    unsubscribe();
    unsubscribe = null;
  }
  isInitialized = false;
};