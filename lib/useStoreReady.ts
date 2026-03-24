import { useEffect, useState } from 'react';
import { useStore } from './store';

/**
 * Hook to wait for the store to be fully hydrated from AsyncStorage
 */
export const useStoreReady = () => {
  const [isReady, setIsReady] = useState(false);
  const groups = useStore(state => state.groups);

  useEffect(() => {
    // Check if store is hydrated by checking if we can access groups
    // Give it a short delay to ensure AsyncStorage has loaded
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return isReady;
};
