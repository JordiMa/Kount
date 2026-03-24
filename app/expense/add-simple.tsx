import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { Button, Input, Card, Avatar, CategoryPicker } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { formatCurrency } from '../../lib/utils';

export default function AddExpenseSimpleScreen() {
  const colors = useColors();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const router = useRouter();
  
  const group = useStore(state => state.groups.find(g => g.id === groupId));
  const addExpense = useStore(state => state.addExpense);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState(group?.members[0]?.id || '');
  const [category, setCategory] = useState('food');
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set(group?.members.map(m => m.id) || [])
  );

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md, paddingTop: spacing.md },
    section: { marginBottom: spacing.lg },
    sectionTitle: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
    payerCard: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.md, marginBottom: spacing.sm, borderWidth: 2, borderColor: 'transparent' },
    payerCardSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '08' },
    payerName: { flex: 1, marginLeft: spacing.md, color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
    memberGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    memberButton: { flex: 0.45, aspectRatio: 1.2, alignItems: 'center', justifyContent: 'center', padding: spacing.md, backgroundColor: colors.surface, borderRadius: borderRadius.md, borderWidth: 2, borderColor: colors.border },
    memberButtonSelected: { borderColor: colors.primary, backgroundColor: colors.primary + '15' },
    memberAvatar: { marginBottom: spacing.sm },
    memberName: { color: colors.textSecondary, fontSize: 12, textAlign: 'center' },
    memberNameSelected: { color: colors.primary, fontWeight: '600' },
    splitInfo: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.sm, textAlign: 'center' },
    footer: { padding: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, gap: spacing.md },
    summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { color: colors.textSecondary, fontSize: 14 },
    summaryAmount: { color: colors.primary, fontSize: 24, fontWeight: '700' },
    buttonContainer: { flexDirection: 'row', gap: spacing.md },
    button: { flex: 1 },
  });

  if (!group) {
    return <View style={styles.container}><Text style={{ color: colors.error, textAlign: 'center', marginTop: spacing.xl }}>Groupe non trouvé</Text></View>;
  }

  const handleSave = () => {
    if (!description.trim()) {
      Alert.alert('Erreur', 'Veuillez décrire la dépense');
      return;
    }
    
    const amountNum = parseFloat(amount);
    if (!amount || isNaN(amountNum) || amountNum <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    if (selectedMembers.size === 0) {
      Alert.alert('Erreur', 'Sélectionnez au moins un participant');
      return;
    }

    const splitAmount = amountNum / selectedMembers.size;
    const splits = Array.from(selectedMembers).map(memberId => ({ memberId, amount: splitAmount }));

    addExpense(group.id, {
      description: description.trim(),
      amount: amountNum,
      payerId,
      splits,
      date: Date.now(),
      category,
    });

    router.back();
  };

  const toggleMember = (memberId: string) => {
    const newSelected = new Set(selectedMembers);
    if (newSelected.has(memberId)) {
      if (newSelected.size > 1) newSelected.delete(memberId);
    } else {
      newSelected.add(memberId);
    }
    setSelectedMembers(newSelected);
  };

  const amountNum = parseFloat(amount) || 0;
  const splitAmount = selectedMembers.size > 0 ? amountNum / selectedMembers.size : 0;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Description et montant */}
        <View style={styles.section}>
          <Input
            label="Description"
            placeholder="Ex: Restaurant, Essence..."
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

        {/* Catégorie */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Catégorie</Text>
          <CategoryPicker value={category} onChange={setCategory} />
        </View>

        {/* Qui a payé */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qui a payé ?</Text>
          <View style={styles.memberGrid}>
            {group.members.map(member => (
              <TouchableOpacity
                key={member.id}
                style={[styles.memberButton, payerId === member.id && styles.memberButtonSelected]}
                onPress={() => setPayerId(member.id)}
              >
                <Avatar name={member.name} color={member.avatarColor} size="small" />
                <Text style={[styles.memberName, payerId === member.id && styles.memberNameSelected]}>
                  {member.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Qui participe */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Participants</Text>
          <View style={styles.memberGrid}>
            {group.members.map(member => (
              <TouchableOpacity
                key={member.id}
                style={[styles.memberButton, selectedMembers.has(member.id) && styles.memberButtonSelected]}
                onPress={() => toggleMember(member.id)}
              >
                <Avatar name={member.name} color={member.avatarColor} size="small" />
                <Text style={[styles.memberName, selectedMembers.has(member.id) && styles.memberNameSelected]}>
                  {member.name}
                </Text>
                {selectedMembers.has(member.id) && (
                  <Text style={styles.splitInfo}>{formatCurrency(splitAmount, group.currency)}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Footer avec résumé */}
      <View style={styles.footer}>
        <View style={styles.summary}>
          <View>
            <Text style={styles.summaryLabel}>Montant total</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(amountNum, group.currency)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.summaryLabel}>Par personne</Text>
            <Text style={styles.summaryAmount}>{formatCurrency(splitAmount, group.currency)}</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button title="Annuler" variant="secondary" onPress={() => router.back()} style={styles.button} />
          <Button title="Ajouter" variant="primary" onPress={handleSave} style={styles.button} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
