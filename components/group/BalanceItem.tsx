import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar } from '../ui';
import { useColors } from '../../lib/useTheme';
import { spacing } from '../../lib/theme';
import { formatCurrency, Balance } from '../../lib/utils';

interface BalanceItemProps {
  balance: Balance;
  currency: string;
}

export const BalanceItem: React.FC<BalanceItemProps> = ({ balance, currency }) => {
  const colors = useColors();
  
  const styles = StyleSheet.create({
    container: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
    content: { flex: 1, marginLeft: spacing.sm },
    name: { color: colors.textPrimary, fontSize: 15, fontWeight: '500' },
    amount: { fontSize: 15, fontWeight: '600' },
    positive: { color: colors.success },
    negative: { color: colors.error },
    neutral: { color: colors.textSecondary },
  });

  return (
    <View style={styles.container}>
      <Avatar name={balance.memberName} color={balance.avatarColor} size="medium" />
      <View style={styles.content}>
        <Text style={styles.name}>{balance.memberName}</Text>
      </View>
      <Text style={[styles.amount, balance.balance > 0.01 ? styles.positive : balance.balance < -0.01 ? styles.negative : styles.neutral]}>
        {balance.balance > 0.01 ? '+' : ''}{formatCurrency(balance.balance, currency)}
      </Text>
    </View>
  );
};
