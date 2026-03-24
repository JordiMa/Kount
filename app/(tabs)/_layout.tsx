import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStore } from '../../lib/store';
import { darkColors, lightColors } from '../../lib/theme';

function TabIcon({ name, focused, color }: { name: string; focused: boolean; color: string }) {
  const iconMap: Record<string, string> = { 
    index: 'account-multiple', 
    activity: 'history', 
    settings: 'cog' 
  };
  
  return (
    <View style={styles.tabIcon}>
      <MaterialCommunityIcons 
        name={iconMap[name] as any} 
        size={24} 
        color={color} 
      />
    </View>
  );
}

export default function TabLayout() {
  const theme = useStore(state => state.settings.theme);
  const colors = theme === 'dark' ? darkColors : lightColors;
  
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, height: 80, paddingBottom: 20, paddingTop: 10 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700', fontSize: 24 },
      }}
    >
      <Tabs.Screen 
        name="index" 
        options={{ 
          title: 'Groupes', 
          tabBarIcon: ({ color }) => <TabIcon name="index" focused color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="activity" 
        options={{ 
          title: 'Activité', 
          tabBarIcon: ({ color }) => <TabIcon name="activity" focused color={color} /> 
        }} 
      />
      <Tabs.Screen 
        name="settings" 
        options={{ 
          title: 'Paramètres', 
          tabBarIcon: ({ color }) => <TabIcon name="settings" focused color={color} /> 
        }} 
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center' },
});
