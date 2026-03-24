import React from 'react';
import { View, Text, ScrollView, StyleSheet, Switch } from 'react-native';
import { useStore } from '../../lib/store';
import { Card } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing } from '../../lib/theme';

export default function SettingsScreen() {
  const colors = useColors();
  const isOnline = useStore(state => state.isOnline);
  const isSyncing = useStore(state => state.isSyncing);
  const lastSyncTime = useStore(state => state.lastSyncTime);
  const settings = useStore(state => state.settings);
  const setTheme = useStore(state => state.setTheme);
  const loadGroups = useStore(state => state.loadGroups);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    sectionTitle: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
    card: { padding: spacing.md },
    settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    settingLabel: { color: colors.textPrimary, fontSize: 15, fontWeight: '500' },
    settingValue: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
    divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
    statusDot: { width: 10, height: 10, borderRadius: 5 },
    onlineDot: { backgroundColor: colors.success },
    offlineDot: { backgroundColor: colors.error },
    online: { color: colors.success },
    offline: { color: colors.error },
    syncButton: { color: colors.primary, fontSize: 14, fontWeight: '600' },
    syncButtonDisabled: { opacity: 0.5 },
    aboutRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
    appName: { color: colors.textPrimary, fontSize: 18, fontWeight: '700' },
    appVersion: { color: colors.textSecondary, fontSize: 13 },
    appDescription: { color: colors.textSecondary, fontSize: 13, lineHeight: 18, marginBottom: spacing.sm },
    feature: { color: colors.textSecondary, fontSize: 12, lineHeight: 20 },
    featureList: { marginTop: spacing.xs },
    bottomPadding: { height: 40 },
  });

  const formatSyncTime = (timestamp: number | null) => {
    if (!timestamp) return 'Jamais';
    return new Date(timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Synchronisation</Text>
        
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Statut de connexion</Text>
              <Text style={[styles.settingValue, isOnline ? styles.online : styles.offline]}>{isOnline ? 'En ligne' : 'Hors ligne'}</Text>
            </View>
            <View style={[styles.statusDot, isOnline ? styles.onlineDot : styles.offlineDot]} />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Dernière synchronisation</Text>
              <Text style={styles.settingValue}>{formatSyncTime(lastSyncTime)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Dernière synchronisation</Text>
              <Text style={styles.settingValue}>{lastSyncTime ? new Date(lastSyncTime).toLocaleString() : 'Jamais'}</Text>
            </View>
            <Text style={[styles.syncButton, isSyncing && styles.syncButtonDisabled]} onPress={() => !isSyncing && loadGroups()}>
              {isSyncing ? 'Chargement...' : 'Recharger'}
            </Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Apparence</Text>
        
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <View>
              <Text style={styles.settingLabel}>Mode sombre</Text>
              <Text style={styles.settingValue}>{settings.theme === 'dark' ? 'Activé' : 'Désactivé'}</Text>
            </View>
            <Switch
              value={settings.theme === 'dark'}
              onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
              trackColor={{ false: colors.surfaceLight, true: colors.primaryDark }}
              thumbColor={settings.theme === 'dark' ? colors.primary : colors.textSecondary}
            />
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Données</Text>
        
        <Card style={styles.card}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Statut de connexion</Text>
            <Text style={[styles.settingValue, { color: isOnline ? colors.success : colors.error }]}>
              {isOnline ? 'En ligne' : 'Hors ligne'}
            </Text>
          </View>
        </Card>

        <Text style={styles.sectionTitle}>À propos</Text>
        
        <Card style={styles.card}>
          <View style={styles.aboutRow}>
            <Text style={styles.appName}>Kount</Text>
            <Text style={styles.appVersion}>Version 1.0.0</Text>
          </View>
          <Text style={styles.appDescription}>L'application moderne pour partager vos dépenses entre amis, en toute simplicité.</Text>
          <View style={styles.featureList}>
            <Text style={styles.feature}>• Fonctionne hors ligne</Text>
            <Text style={styles.feature}>• Synchronisation automatique</Text>
            <Text style={styles.feature}>• Calcul automatique des dettes</Text>
            <Text style={styles.feature}>• Catégories de dépenses</Text>
            <Text style={styles.feature}>• Export CSV</Text>
            <Text style={styles.feature}>• Tri et filtrage</Text>
          </View>
        </Card>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}
