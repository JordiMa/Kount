import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Expense, Member } from '../../lib/types';
import { Avatar, CategoryIcon } from '../ui';
import { useColors } from '../../lib/useTheme';
import { spacing } from '../../lib/theme';
import { formatCurrency } from '../../lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ExpenseItemProps {
  expense: Expense;
  payer: Member | undefined;
  currency: string;
  groupId: string;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, payer, currency, groupId }) => {
  const colors = useColors();
  const router = useRouter();

  const styles = StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    categoryBadge: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
    content: { flex: 1, marginLeft: spacing.sm },
    description: { color: colors.textPrimary, fontSize: 15, fontWeight: '500' },
    payer: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    amountContainer: { alignItems: 'flex-end' },
    amount: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
    splitInfo: { color: colors.textSecondary, fontSize: 11 },
  });

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={() => router.push({ pathname: '/expense/add', params: { groupId, expenseId: expense.id } })}
      activeOpacity={0.7}
    >
      <View style={styles.categoryBadge}>
        <CategoryIcon categoryId={expense.category} size={20} />
      </View>
      <View style={styles.content}>
        <Text style={styles.description} numberOfLines={1}>{expense.description}</Text>
        <Text style={styles.payer}>Paid by {payer?.name || 'Unknown'} • {format(new Date(expense.date), 'd MMM yyyy', { locale: fr })}</Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={styles.amount}>{formatCurrency(expense.amount, currency)}</Text>
        <Text style={styles.splitInfo}>{expense.splits.length} split</Text>
      </View>
    </TouchableOpacity>
  );
};
