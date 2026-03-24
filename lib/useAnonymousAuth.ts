import { useEffect, useRef } from 'react';
import { useStore } from './store';
import { initRealtimeSync } from './initRealtimeSync';

/**
 * Hook to initialize sync on app startup
 * Reads and writes directly to Firebase
 */
export const useAnonymousAuth = () => {
  const loadGroups = useStore(state => state.loadGroups);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    
    console.log('[App] ========== INITIALIZING APP ==========');
    console.log('[App] About to load groups...');
    
    // Load groups from Firebase
    loadGroups();
    
    console.log('[App] About to init realtime sync...');
    
    // Initialize real-time sync
    initRealtimeSync();
    
    console.log('[App] ========== INIT DONE ==========');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
};
