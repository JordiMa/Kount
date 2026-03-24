import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { useStore } from '../lib/store';
import { darkColors, lightColors } from '../lib/theme';
import { useOnlineStatus } from '../lib/useOnlineStatus';
import { useAnonymousAuth } from '../lib/useAnonymousAuth';

export default function RootLayout() {
  const theme = useStore(state => state.settings.theme);
  const isOnline = useStore(state => state.isOnline);
  const colors = theme === 'dark' ? darkColors : lightColors;
  
  // Initialize app
  useAnonymousAuth();
  
  // Initialize online status detection
  useOnlineStatus();
  
  const containerStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
  });

  return (
    <View style={containerStyles.container}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="group/[id]" options={{ title: 'Groupe', headerBackTitle: 'Retour' }} />
        <Stack.Screen name="group/create" options={{ title: 'Nouveau groupe', presentation: 'modal' }} />
        <Stack.Screen name="expense/add" options={{ title: 'Nouvelle dépense', presentation: 'modal' }} />
        <Stack.Screen name="member/edit" options={{ title: 'Modifier le membre', presentation: 'modal' }} />
      </Stack>
      {!isOnline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Vous êtes hors ligne - Les modifications sont désactivées</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    position: 'absolute',
    bottom: 85,
    left: 0,
    right: 0,
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    zIndex: 999,
  },
  offlineText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
