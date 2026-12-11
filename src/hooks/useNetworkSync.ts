import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '@/store/useAppStore';

export function useNetworkSync(): void {
  const setOnlineStatus = useAppStore((s) => s.setOnlineStatus);
  const syncPendingRequests = useAppStore((s) => s.syncPendingRequests);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online = Boolean(state.isConnected && state.isInternetReachable !== false);
      setOnlineStatus(online);
      if (online) {
        void syncPendingRequests();
      }
    });

    return () => unsubscribe();
  }, [setOnlineStatus, syncPendingRequests]);
}
