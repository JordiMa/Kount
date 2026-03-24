import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView, Alert, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { GroupCard } from '../../components/group';
import { QuickExpenseModal } from '../../components/QuickExpenseModal';
import { JoinGroupModal } from '../../components/JoinGroupModal';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';

export default function GroupsScreen() {
  const router = useRouter();
  const colors = useColors();
  const allGroups = useStore(state => state.groups);
  const joinedGroupIds = useStore(state => state.joinedGroupIds);
  const groups = allGroups.filter(g => !g.deletedAt && joinedGroupIds.includes(g.id));
  const addExpense = useStore(state => state.addExpense);
  
  const joinGroupByInviteCode = useStore(state => state.joinGroupByInviteCode);
  const joinByRecoveryCode = useStore(state => state.joinByRecoveryCode);
  const refreshGroups = useStore(state => state.refreshGroups);
  const isSyncing = useStore(state => state.isSyncing);
  const isOnline = useStore(state => state.isOnline);
  const [quickModalVisible, setQuickModalVisible] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const totalExpenses = groups.reduce((sum, g) => sum + g.expenses.length, 0);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshGroups();
    setRefreshing(false);
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, paddingTop: spacing.sm },
    headerTitle: { color: colors.textPrimary, fontSize: 32, fontWeight: '800', marginBottom: spacing.xs },
    headerSubtitle: { color: colors.textSecondary, fontSize: 14 },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    sectionTitle: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginTop: spacing.lg, marginBottom: spacing.md, textTransform: 'uppercase', letterSpacing: 0.5 },
    quickStats: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
    statPill: { flex: 1, paddingVertical: spacing.md, paddingHorizontal: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.lg, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    statNumber: { color: colors.primary, fontSize: 24, fontWeight: '700' },
    statLabel: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.xs },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 100 },
    emptyTitle: { color: colors.textPrimary, fontSize: 22, fontWeight: '700', marginBottom: spacing.sm, textAlign: 'center' },
    emptySubtitle: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', maxWidth: 280, lineHeight: 20, marginBottom: spacing.lg },
    buttonGroup: { flexDirection: 'column', gap: spacing.sm, width: '100%', paddingHorizontal: spacing.lg },
    button: { paddingVertical: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center' },
    primaryButton: { backgroundColor: colors.primary },
    secondaryButton: { borderWidth: 2, borderColor: colors.primary },
    buttonText: { fontSize: 16, fontWeight: '600' },
    primaryButtonText: { color: '#fff' },
    secondaryButtonText: { color: colors.primary },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
    fabSecondary: { position: 'absolute', bottom: 88, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
    bottomPadding: { height: 80 },
  });

  const handleAddExpense = (groupId: string) => {
    setSelectedGroupId(groupId);
    setQuickModalVisible(true);
  };

  const handleQuickAddExpense = (data: any) => {
    if (selectedGroup) {
      addExpense(selectedGroup.id, data);
    }
  };

  const handleJoinWithCode = async (code: string, memberName: string): Promise<boolean> => {
    if (!isOnline) {
      Alert.alert('Hors ligne', 'Vous ne pouvez pas rejoindre un groupe sans connexion internet.');
      return false;
    }
    return await joinGroupByInviteCode(code, memberName);
  };

  const handleJoinWithRecovery = async (code: string, memberName: string): Promise<boolean> => {
    if (!isOnline) {
      Alert.alert('Hors ligne', 'Vous ne pouvez pas récupérer un groupe sans connexion internet.');
      return false;
    }
    return await joinByRecoveryCode(code, memberName);
  };

  const handleCreateGroup = () => {
    if (!isOnline) {
      Alert.alert('Hors ligne', 'Vous ne pouvez pas créer un groupe sans connexion internet.');
      return;
    }
    router.push('/group/create');
  };

  const handleJoinGroup = () => {
    if (!isOnline) {
      Alert.alert('Hors ligne', 'Vous ne pouvez pas rejoindre un groupe sans connexion internet.');
      return;
    }
    setJoinModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Kount</Text>
        <Text style={styles.headerSubtitle}>Gestion des dépenses simplifiée</Text>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
        }
      >
        {/* Quick Stats */}
        {groups.length > 0 && (
          <>
            <View style={styles.quickStats}>
              <View style={styles.statPill}>
                <Text style={styles.statNumber}>{groups.length}</Text>
                <Text style={styles.statLabel}>Groupes</Text>
              </View>
              <View style={styles.statPill}>
                <Text style={styles.statNumber}>{totalExpenses}</Text>
                <Text style={styles.statLabel}>Dépenses</Text>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Vos Groupes</Text>
          </>
        )}

        {/* Groups List or Empty State */}
        {groups.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="account-multiple" size={64} color={colors.textSecondary} style={{ marginBottom: spacing.lg }} />
            <Text style={styles.emptyTitle}>Aucun groupe</Text>
            <Text style={styles.emptySubtitle}>Créez votre premier groupe pour commencer à partager les dépenses</Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={[styles.button, styles.primaryButton]} 
                onPress={handleCreateGroup}
              >
                <Text style={[styles.buttonText, styles.primaryButtonText]}>+ Créer un groupe</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.secondaryButton]} 
                onPress={handleJoinGroup}
              >
                <Text style={[styles.buttonText, styles.secondaryButtonText]}>Rejoindre un groupe</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          groups.map(group => <GroupCard key={group.id} group={group} />)
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* FAB - Create Group (when groups exist) */}
      {groups.length > 0 && (
        <>
          <TouchableOpacity 
            style={styles.fabSecondary} 
            onPress={handleJoinGroup} 
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="account-plus" size={28} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.fab} 
            onPress={handleCreateGroup} 
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="plus" size={32} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      {/* Quick Add Modal */}
      <QuickExpenseModal
        visible={quickModalVisible}
        group={selectedGroup || null}
        onClose={() => setQuickModalVisible(false)}
        onAddExpense={handleQuickAddExpense}
      />

      {/* Join Group Modal */}
      <JoinGroupModal
        visible={joinModalVisible}
        onJoinWithCode={handleJoinWithCode}
        onJoinWithRecovery={handleJoinWithRecovery}
        onClose={() => setJoinModalVisible(false)}
      />
    </SafeAreaView>
  );
}
