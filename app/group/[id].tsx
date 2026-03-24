import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Share } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { Button, Card, Avatar, Input, SortFilter } from '../../components/ui';
import { ExpenseItem, BalanceItem } from '../../components/group';
import { InviteModal } from '../../components/InviteModal';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { calculateBalances, calculateSettlements, formatCurrency, sortExpenses, filterExpenses, exportToCSV, SortOption } from '../../lib/utils';

type Tab = 'expenses' | 'balances' | 'settle' | 'history';

export default function GroupDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const group = useStore(state => state.groups.find(g => g.id === id));
  const activeMembers = group?.members.filter(m => !m.deletedAt) || [];
  const deleteGroup = useStore(state => state.deleteGroup);
  const addMember = useStore(state => state.addMember);
  const addSettlement = useStore(state => state.addSettlement);
  const createInviteCode = useStore(state => state.createInviteCode);
  const revokeInviteCode = useStore(state => state.revokeInviteCode);
  const joinGroupWithCode = useStore(state => state.joinGroupWithCode);

  const [activeTab, setActiveTab] = useState<Tab>('expenses');
  const [newMemberName, setNewMemberName] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [memberFilter, setMemberFilter] = useState<string | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    headerCard: { marginTop: spacing.md, marginBottom: spacing.md },
    headerRow: { flexDirection: 'row', alignItems: 'center' },
    membersAvatars: { flexDirection: 'row', marginRight: spacing.md },
    avatarWrapper: { borderWidth: 2, borderColor: colors.surface, borderRadius: 999 },
    moreMembers: { width: 40, height: 40, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center', marginLeft: -10 },
    moreMembersText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
    headerInfo: { flex: 1 },
    groupName: { color: colors.textPrimary, fontSize: 22, fontWeight: '700' },
    groupDesc: { color: colors.textSecondary, fontSize: 14, marginTop: 2 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
    totalLabel: { color: colors.textSecondary, fontSize: 14 },
    totalAmount: { color: colors.textPrimary, fontSize: 24, fontWeight: '700' },
    tabs: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: borderRadius.md, padding: 4, marginBottom: spacing.md },
    tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: borderRadius.sm },
    activeTab: { backgroundColor: colors.primary },
    tabText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
    activeTabText: { color: '#fff' },
    emptyCard: { alignItems: 'center', paddingVertical: spacing.xl },
    emptyText: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
    settlementItem: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    settlementPersons: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
    settlementArrow: { color: colors.textSecondary, marginHorizontal: spacing.sm },
    settlementContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    settlementAmount: { color: colors.textPrimary, fontSize: 14, flex: 1 },
    settleButton: { marginLeft: spacing.sm },
    settledText: { color: colors.success, fontSize: 16, fontWeight: '600', textAlign: 'center', paddingVertical: spacing.md },
    historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    historyIcon: { fontSize: 16, color: colors.success, marginRight: spacing.sm },
    historyContent: { flex: 1 },
    historyText: { color: colors.textPrimary, fontSize: 14 },
    historyDate: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    sectionTitle: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
    memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    memberName: { color: colors.textPrimary, fontSize: 15, marginLeft: spacing.sm, flex: 1 },
    addMemberButton: { paddingVertical: spacing.sm, alignItems: 'center' },
    addMemberText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
    addMemberRow: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.sm },
    confirmAddButton: { width: 48, height: 48, backgroundColor: colors.primary, borderRadius: borderRadius.md, alignItems: 'center', justifyContent: 'center', marginLeft: spacing.sm },
    actions: { marginTop: spacing.lg, gap: spacing.sm },
    actionButton: { marginBottom: spacing.xs },
    bottomPadding: { height: 100 },
    errorText: { color: colors.error, fontSize: 16, textAlign: 'center', marginTop: spacing.xl },
    fab: { position: 'absolute', bottom: 24, right: 24, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
    fabText: { color: '#fff', fontSize: 28, fontWeight: '300', marginTop: -2 },
  });


  const balances = group ? calculateBalances(group) : [];
  const settlements = group ? calculateSettlements(group) : [];
  const totalSpent = group ? group.expenses.filter(e => !e.deletedAt).reduce((sum, e) => sum + e.amount, 0) : 0;

  const filteredExpenses = useMemo(() => {
    if (!group) return [];
    const activeExpenses = group.expenses.filter(e => !e.deletedAt);
    const filtered = filterExpenses(activeExpenses, memberFilter);
    return sortExpenses(filtered, sortBy);
  }, [group, memberFilter, sortBy]);

  const handleDelete = () => {
    Alert.alert('Supprimer le groupe', 'Êtes-vous sûr de vouloir supprimer ce groupe ? Cette action est irréversible.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { deleteGroup(group!.id); router.back(); } },
    ]);
  };

  const handleAddMember = () => {
    if (newMemberName.trim()) {
      addMember(group!.id, newMemberName.trim());
      setNewMemberName('');
      setShowAddMember(false);
    }
  };

  const handleSettle = (settlement: { from: any; to: any; amount: number }) => {
    Alert.alert(
      'Confirmer le règlement',
      `${settlement.from.name} doit payer ${formatCurrency(settlement.amount, group!.currency)} à ${settlement.to.name}`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: () => {
            addSettlement(group!.id, {
              fromMemberId: settlement.from.id,
              toMemberId: settlement.to.id,
              amount: settlement.amount,
              date: Date.now(),
            });
            setRefreshKey(k => k + 1);
          },
        },
      ]
    );
  };

  const handleExportCSV = async () => {
    try {
      const csv = exportToCSV(group!);
      await Share.share({
        message: csv,
        title: `${group!.name}_depenses.csv`,
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de exporter les données');
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'expenses', label: 'Dépenses' },
    { key: 'balances', label: 'Balances' },
    { key: 'settle', label: 'Règlement' },
    { key: 'history', label: 'Historique' },
  ];

  // Show error if group was deleted
  if (!group) {
    return (
      <View style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={styles.errorText}>Groupe supprimé</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} key={refreshKey}>
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <View style={styles.membersAvatars}>
              {activeMembers.slice(0, 5).map((member, index) => (
                <View key={member.id} style={[styles.avatarWrapper, { marginLeft: index > 0 ? -10 : 0 }]}>
                  <Avatar name={member.name} color={member.avatarColor} size="medium" />
                </View>
              ))}
              {activeMembers.length > 5 && (
                <View style={[styles.avatarWrapper, styles.moreMembers]}>
                  <Text style={styles.moreMembersText}>+{activeMembers.length - 5}</Text>
                </View>
              )}
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.groupName}>{group.name}</Text>
              {group.description ? <Text style={styles.groupDesc}>{group.description}</Text> : null}
            </View>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total dépensé</Text>
            <Text style={styles.totalAmount}>{formatCurrency(totalSpent, group!.currency)}</Text>
          </View>
        </Card>

        <View style={styles.tabs}>
          {tabs.map(tab => (
            <TouchableOpacity key={tab.key} style={[styles.tab, activeTab === tab.key && styles.activeTab]} onPress={() => setActiveTab(tab.key)}>
              <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'expenses' && (
          <View>
            <SortFilter
              sortBy={sortBy}
              onSortChange={setSortBy}
              memberFilter={memberFilter}
              onMemberFilterChange={setMemberFilter}
              members={activeMembers}
              onApply={() => setRefreshKey(k => k + 1)}
            />
            {filteredExpenses.length === 0 ? (
              <Card style={styles.emptyCard}>
                <Text style={styles.emptyText}>Aucune dépense</Text>
              </Card>
            ) : (
              <Card>
                {filteredExpenses.map(expense => (
                  <ExpenseItem key={expense.id} expense={expense} payer={activeMembers.find(m => m.id === expense.payerId)} currency={group!.currency} groupId={group.id} />
                ))}
              </Card>
            )}
          </View>
        )}

        {activeTab === 'balances' && (
          <Card>
            {balances.map(balance => <BalanceItem key={balance.memberId} balance={balance} currency={group!.currency} />)}
          </Card>
        )}

        {activeTab === 'settle' && (
          <Card>
            {settlements.length === 0 ? (
              <Text style={styles.settledText}>Tout est réglé !</Text>
            ) : (
              settlements.map((settlement, index) => (
                <View key={index} style={styles.settlementItem}>
                  <View style={styles.settlementPersons}>
                    <Avatar name={settlement.from.name} color={settlement.from.avatarColor} size="small" />
                    <Text style={styles.settlementArrow}>→</Text>
                    <Avatar name={settlement.to.name} color={settlement.to.avatarColor} size="small" />
                  </View>
                  <View style={styles.settlementContent}>
                    <Text style={styles.settlementAmount}>{settlement.from.name} doit {formatCurrency(settlement.amount, group!.currency)} à {settlement.to.name}</Text>
                    <Button title="Marquer payé" onPress={() => handleSettle(settlement)} size="small" style={styles.settleButton} />
                  </View>
                </View>
              ))
            )}
          </Card>
        )}

        {activeTab === 'history' && (
          <Card>
            {group.settlements.length === 0 ? (
              <Text style={styles.emptyText}>Aucun règlement enregistré</Text>
            ) : (
              group.settlements
                .sort((a, b) => b.date - a.date)
                .map((settlement, index) => {
                  const fromMember = activeMembers.find(m => m.id === settlement.fromMemberId);
                  const toMember = activeMembers.find(m => m.id === settlement.toMemberId);
                  return (
                    <View key={index} style={styles.historyItem}>
                      <Text style={styles.historyIcon}>✓</Text>
                      <View style={styles.historyContent}>
                        <Text style={styles.historyText}>
                          {fromMember?.name} a payé {formatCurrency(settlement.amount, group!.currency)} à {toMember?.name}
                        </Text>
                        <Text style={styles.historyDate}>{new Date(settlement.date).toLocaleDateString('fr-FR')}</Text>
                      </View>
                    </View>
                  );
                })
            )}
          </Card>
        )}

        <Text style={styles.sectionTitle}>Membres ({activeMembers.length})</Text>
        
        <Card>
          {activeMembers.map(member => (
            <TouchableOpacity key={member.id} style={styles.memberRow} onPress={() => router.push({ pathname: '/member/edit', params: { groupId: group.id, memberId: member.id } })}>
              <Avatar name={member.name} color={member.avatarColor} size="small" />
              <Text style={styles.memberName}>{member.name}</Text>
              <MaterialCommunityIcons name="pencil" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ))}
          
          {showAddMember ? (
            <View style={styles.addMemberRow}>
              <Input value={newMemberName} onChangeText={setNewMemberName} placeholder="Nom du nouveau membre" style={{ marginBottom: 0, flex: 1 }} />
              <TouchableOpacity style={styles.confirmAddButton} onPress={handleAddMember}>
                <MaterialCommunityIcons name="check" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.addMemberButton} onPress={() => setShowAddMember(true)}>
              <Text style={styles.addMemberText}>+ Ajouter un membre</Text>
            </TouchableOpacity>
          )}
        </Card>

        <View style={styles.actions}>
          <Button title="Inviter des personnes" onPress={() => setShowInviteModal(true)} variant="secondary" iconName="share-variant" style={styles.actionButton} />
          <Button title="Exporter en CSV" onPress={handleExportCSV} variant="secondary" iconName="download" style={styles.actionButton} />
          <Button title="Supprimer le groupe" onPress={handleDelete} variant="danger" style={styles.actionButton} />
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {group && (
        <InviteModal
          visible={showInviteModal}
          groupId={group.id}
          groupName={group.name}
          inviteCode={group.inviteCode}
          recoveryCode={group.recoveryCode}
          onCreateCode={() => createInviteCode(group.id)}
          onRevokeCode={() => revokeInviteCode(group.id)}
          onJoinWithCode={(code, name) => joinGroupWithCode(group.id, code, name)}
          onClose={() => {
            setShowInviteModal(false);
            setRefreshKey(k => k + 1);
          }}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push({ pathname: '/expense/add', params: { groupId: group.id } })} activeOpacity={0.8}>
        <MaterialCommunityIcons name="plus" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}
