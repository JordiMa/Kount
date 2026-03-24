import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Group } from '../../lib/types';
import { Card, Avatar } from '../ui';
import { useColors } from '../../lib/useTheme';
import { spacing } from '../../lib/theme';
import { formatCurrency, calculateBalances } from '../../lib/utils';

interface GroupCardProps {
  group: Group;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  const colors = useColors();
  const router = useRouter();
  const activeMembers = group.members.filter(m => !m.deletedAt);
  const balances = calculateBalances(group);
  const totalSpent = group.expenses.filter(e => !e.deletedAt).reduce((sum, e) => sum + e.amount, 0);
  const userDebts = balances.filter(b => b.balance < -0.01);
  const userCredits = balances.filter(b => b.balance > 0.01);

  const styles = StyleSheet.create({
    card: { marginBottom: spacing.md },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg },
    info: { flex: 1 },
    groupName: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: spacing.xs },
    membersRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    memberAvatar: { borderWidth: 2, borderColor: colors.background, borderRadius: 999 },
    memberCount: { color: colors.textSecondary, fontSize: 12, marginLeft: spacing.sm },
    stats: { flexDirection: 'row', gap: spacing.md },
    statItem: { alignItems: 'center' },
    statValue: { color: colors.primary, fontSize: 18, fontWeight: '700' },
    statLabel: { color: colors.textSecondary, fontSize: 11, marginTop: 2, textTransform: 'uppercase' },
    statusBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, backgroundColor: colors.success + '20', borderRadius: 12, alignSelf: 'flex-start' },
    statusText: { color: colors.success, fontSize: 11, fontWeight: '600' },
    debtBadge: { backgroundColor: colors.error + '20' },
    debtText: { color: colors.error },
  });

  return (
    <TouchableOpacity onPress={() => router.push(`/group/${group.id}`)} activeOpacity={0.7}>
      <Card style={styles.card} variant="elevated">
        <View style={styles.header}>
          <View style={styles.info}>
            <Text style={styles.groupName}>{group.name}</Text>
            <View style={styles.membersRow}>
              {activeMembers.slice(0, 3).map((member, index) => (
                <View key={member.id} style={[styles.memberAvatar, { marginLeft: index > 0 ? -6 : 0 }]}>
                  <Avatar name={member.name} color={member.avatarColor} size="small" />
                </View>
              ))}
              {activeMembers.length > 3 && (
                <Text style={styles.memberCount}>+{activeMembers.length - 3}</Text>
              )}
            </View>
          </View>

          {/* Status badge */}
          {userDebts.length > 0 ? (
            <View style={[styles.statusBadge, styles.debtBadge]}>
              <MaterialCommunityIcons name="alert-circle" size={16} color={colors.error} style={{ marginRight: spacing.xs }} />
              <Text style={[styles.statusText, styles.debtText]}>À payer</Text>
            </View>
          ) : userCredits.length > 0 ? (
            <View style={styles.statusBadge}>
              <MaterialCommunityIcons name="check-circle" size={16} color={colors.success} style={{ marginRight: spacing.xs }} />
              <Text style={styles.statusText}>Remboursé</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{group.expenses.filter(e => !e.deletedAt).length}</Text>
            <Text style={styles.statLabel}>Dépenses</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatCurrency(totalSpent, group.currency).slice(0, -3)}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, balances.length > 0 && (balances[0].balance >= 0 ? { color: colors.success } : { color: colors.error })]}>
              {balances.length > 0 ? (balances[0].balance >= 0 ? '+' : '') + formatCurrency(balances[0].balance, group.currency).slice(0, -3) : '0'}
            </Text>
            <Text style={styles.statLabel}>Balance</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};
