import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useColors } from '../lib/useTheme';
import { spacing, borderRadius } from '../lib/theme';
import { Button, Input, Avatar } from './ui';
import { Group } from '../lib/types';
import { formatCurrency } from '../lib/utils';

interface QuickExpenseModalProps {
  visible: boolean;
  group: Group | null;
  onClose: () => void;
  onAddExpense: (data: {
    description: string;
    amount: number;
    payerId: string;
    category: string;
    splits: Array<{ memberId: string; amount: number }>;
  }) => void;
}

export const QuickExpenseModal: React.FC<QuickExpenseModalProps> = ({
  visible,
  group,
  onClose,
  onAddExpense,
}) => {
  const colors = useColors();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState(group?.members[0]?.id || '');

  const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    container: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, padding: spacing.lg, maxHeight: '90%' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
    closeButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
    closeText: { color: colors.textSecondary, fontSize: 18 },
    section: { marginBottom: spacing.lg },
    sectionTitle: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginBottom: spacing.md, textTransform: 'uppercase' },
    payerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    payerButton: { flex: 1, minWidth: '45%', alignItems: 'center', padding: spacing.md, backgroundColor: colors.background, borderRadius: borderRadius.md, borderWidth: 2, borderColor: colors.border },
    payerButtonSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '10' },
    payerName: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.sm, textAlign: 'center' },
    payerNameSelected: { color: colors.primary, fontWeight: '600' },
    summary: { backgroundColor: colors.background, padding: spacing.md, borderRadius: borderRadius.md, marginBottom: spacing.lg },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
    summaryLabel: { color: colors.textSecondary, fontSize: 12 },
    summaryValue: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
    buttons: { flexDirection: 'row', gap: spacing.md },
    button: { flex: 1 },
  });

  if (!group) return null;

  const handleAdd = () => {
    if (!description.trim()) {
      Alert.alert('Erreur', 'Veuillez décrire la dépense');
      return;
    }

    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    const splitAmount = amountNum / group.members.length;
    const splits = group.members.map(member => ({ memberId: member.id, amount: splitAmount }));

    onAddExpense({
      description: description.trim(),
      amount: amountNum,
      payerId,
      category: 'other',
      splits,
    });

    setDescription('');
    setAmount('');
    onClose();
  };

  const amountNum = parseFloat(amount) || 0;
  const splitAmount = group.members.length > 0 ? amountNum / group.members.length : 0;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Ajouter rapidement</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Description & Amount */}
            <View style={styles.section}>
              <Input
                label="Quoi ?"
                placeholder="Repas, Essence..."
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <View style={styles.section}>
              <Input
                label="Montant"
                placeholder="0.00"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Payer */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Qui a payé ?</Text>
              <View style={styles.payerGrid}>
                {group.members.map(member => (
                  <TouchableOpacity
                    key={member.id}
                    style={[styles.payerButton, payerId === member.id && styles.payerButtonSelected]}
                    onPress={() => setPayerId(member.id)}
                  >
                    <Avatar name={member.name} color={member.avatarColor} size="small" />
                    <Text style={[styles.payerName, payerId === member.id && styles.payerNameSelected]}>
                      {member.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Summary */}
            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Montant total</Text>
                <Text style={styles.summaryValue}>{formatCurrency(amountNum, group.currency)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Par personne ({group.members.length})</Text>
                <Text style={styles.summaryValue}>{formatCurrency(splitAmount, group.currency)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.buttons}>
            <Button title="Annuler" variant="secondary" onPress={onClose} style={styles.button} />
            <Button title="Ajouter" variant="primary" onPress={handleAdd} style={styles.button} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
