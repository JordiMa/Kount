import { useEffect, useRef } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useStore } from './store';

/**
 * Hook to detect online/offline status and update store
 */
export function useOnlineStatus() {
  const setOnline = useStore(state => state.setOnline);
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) return;
    hasChecked.current = true;
    
    // Subscribe to network status changes
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = state.isConnected === true && state.isInternetReachable !== false;
      console.log('[NetInfo] Connection state:', state.isConnected, 'internet:', state.isInternetReachable, 'online:', online);
      setOnline(online);
    });

    // Check initial status
    NetInfo.fetch().then(state => {
      const online = state.isConnected === true && state.isInternetReachable !== false;
      console.log('[NetInfo] Initial state:', state.isConnected, 'internet:', state.isInternetReachable, 'online:', online);
      setOnline(online);
    });

    return unsubscribe;
  }, [setOnline]);
}
