import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { Button, Input, Card, Avatar, DatePicker, CategoryPicker } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { formatCurrency } from '../../lib/utils';

export default function AddExpenseScreen() {
  const colors = useColors();
  const { groupId, expenseId } = useLocalSearchParams<{ groupId: string; expenseId?: string }>();
  const router = useRouter();
  
  const group = useStore(state => state.groups.find(g => g.id === groupId));
  const addExpense = useStore(state => state.addExpense);
  const updateExpense = useStore(state => state.updateExpense);
  const deleteExpense = useStore(state => state.deleteExpense);

  const existingExpense = expenseId ? group?.expenses.find(e => e.id === expenseId) : null;
  const isEditing = !!existingExpense;

  // Get active members (not deleted)
  const activeMembers = group?.members.filter(m => !m.deletedAt) || [];

  const [description, setDescription] = useState(existingExpense?.description || '');
  const [amount, setAmount] = useState(existingExpense?.amount.toString() || '');
  const [payerId, setPayerId] = useState(existingExpense?.payerId || activeMembers[0]?.id || '');
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set(existingExpense?.splits.map(s => s.memberId) || activeMembers.map(m => m.id))
  );
  const [date, setDate] = useState(existingExpense?.date || Date.now());
  const [category, setCategory] = useState(existingExpense?.category || 'other');
  const [notes, setNotes] = useState(existingExpense?.notes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    card: { marginTop: spacing.md, marginBottom: 0 },
    sectionTitle: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
    payerOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    payerSelected: { backgroundColor: colors.primary + '15', marginHorizontal: -spacing.md, paddingHorizontal: spacing.md },
    payerName: { color: colors.textPrimary, fontSize: 15, flex: 1, marginLeft: spacing.sm },
    payerNameSelected: { color: colors.primary, fontWeight: '600' },
    checkmark: { color: colors.primary, fontSize: 18, fontWeight: '700' },
    memberOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    memberSelected: { backgroundColor: colors.primary + '15', marginHorizontal: -spacing.md, paddingHorizontal: spacing.md },
    memberName: { color: colors.textPrimary, fontSize: 15, flex: 1, marginLeft: spacing.sm },
    memberNameSelected: { color: colors.primary, fontWeight: '600' },
    splitAmount: { color: colors.textSecondary, fontSize: 14 },
    splitAmountSelected: { color: colors.primary, fontWeight: '600' },
    errorText: { color: colors.error, fontSize: 16, textAlign: 'center', marginTop: spacing.xl },
    errorTextSmall: { color: colors.error, fontSize: 12, marginTop: spacing.sm },
    deleteButton: { marginTop: spacing.lg },
    bottomPadding: { height: 20 },
    footer: { padding: spacing.md, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
    summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    summaryLabel: { color: colors.textSecondary, fontSize: 14 },
    summaryAmount: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
    addButton: { width: '100%' },
  });

  if (!group) {
    return <View style={styles.container}><Text style={styles.errorText}>Groupe non trouvé</Text></View>;
  }

  // Filter members: show active members + deleted members who were in the original expense
  const deletedMemberIds = existingExpense?.splits.map(s => s.memberId) || [];
  const deletedMembersInExpense = group.members.filter(m => m.deletedAt && deletedMemberIds.includes(m.id));
  const availableMembers = [...activeMembers, ...deletedMembersInExpense];

  const toggleMember = (memberId: string) => {
    const newSelected = new Set(selectedMembers);
    if (newSelected.has(memberId)) {
      if (newSelected.size > 1) newSelected.delete(memberId);
    } else {
      newSelected.add(memberId);
    }
    setSelectedMembers(newSelected);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!description.trim()) newErrors.description = 'La description est requise';
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) newErrors.amount = 'Montant invalide';
    if (!payerId) newErrors.payer = 'Sélectionnez un payeur';
    if (selectedMembers.size === 0) newErrors.members = 'Sélectionnez au moins un membre';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const amountNum = parseFloat(amount);
    const splitAmount = amountNum / selectedMembers.size;
    const splits = Array.from(selectedMembers).map(memberId => ({ memberId, amount: splitAmount }));

    if (isEditing && expenseId) {
      updateExpense(group.id, expenseId, {
        description: description.trim(),
        amount: amountNum,
        payerId,
        splits,
        date,
        category,
        notes: notes.trim() || undefined,
      });
    } else {
      addExpense(group.id, { description: description.trim(), amount: amountNum, payerId, splits, date, category, notes: notes.trim() || undefined });
    }
    router.back();
  };

  const handleDelete = () => {
    if (expenseId) {
      deleteExpense(group.id, expenseId);
      router.back();
    }
  };

  const selectedCount = selectedMembers.size;
  const amountNum = parseFloat(amount) || 0;
  const splitAmount = amountNum / selectedCount;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card style={styles.card}>
          <Input label="Description" value={description} onChangeText={setDescription} placeholder="Dîner au restaurant, Courses..." error={errors.description} />
          <Input label="Montant" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" error={errors.amount} />
          <DatePicker label="Date" value={date} onChange={setDate} />
          <CategoryPicker label="Catégorie" value={category} onChange={setCategory} />
        </Card>

        <Text style={styles.sectionTitle}>Payé par</Text>
        
        <Card style={styles.card}>
          {availableMembers.map(member => (
            <TouchableOpacity key={member.id} style={[styles.payerOption, payerId === member.id && styles.payerSelected]} onPress={() => setPayerId(member.id)}>
              <Avatar name={member.name} color={member.avatarColor} size="small" />
              <Text style={[styles.payerName, payerId === member.id && styles.payerNameSelected]}>{member.name}</Text>
              {payerId === member.id && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
          ))}
          {errors.payer && <Text style={styles.errorTextSmall}>{errors.payer}</Text>}
        </Card>

        <Text style={styles.sectionTitle}>Partager entre</Text>
        
        <Card style={styles.card}>
          {availableMembers.map(member => (
            <TouchableOpacity key={member.id} style={[styles.memberOption, selectedMembers.has(member.id) && styles.memberSelected]} onPress={() => toggleMember(member.id)}>
              <Avatar name={member.name} color={member.avatarColor} size="small" />
              <Text style={[styles.memberName, selectedMembers.has(member.id) && styles.memberNameSelected]}>{member.name}</Text>
              <Text style={[styles.splitAmount, selectedMembers.has(member.id) && styles.splitAmountSelected]}>
                {selectedMembers.has(member.id) ? formatCurrency(splitAmount, group.currency) : '-'}
              </Text>
            </TouchableOpacity>
          ))}
          {errors.members && <Text style={styles.errorTextSmall}>{errors.members}</Text>}
        </Card>

        <Text style={styles.sectionTitle}>Notes (optionnel)</Text>
        <Card style={styles.card}>
          <Input value={notes} onChangeText={setNotes} placeholder="Ajouter des notes..." multiline numberOfLines={3} />
        </Card>

        {isEditing && (
          <Button title="Supprimer cette dépense" onPress={handleDelete} variant="danger" style={styles.deleteButton} />
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>Montant par personne</Text>
          <Text style={styles.summaryAmount}>{formatCurrency(splitAmount, group.currency)}</Text>
        </View>
        <Button title={isEditing ? 'Enregistrer' : 'Ajouter la dépense'} onPress={handleSave} size="large" style={styles.addButton} />
      </View>
    </KeyboardAvoidingView>
  );
}
