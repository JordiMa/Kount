import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { Button, Input, Card } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { CURRENCIES } from '../../lib/types';

export default function CreateGroupScreen() {
  const colors = useColors();
  const router = useRouter();
  const createGroup = useStore(state => state.createGroup);
  const isOnline = useStore(state => state.isOnline);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState('EUR');
  const [members, setMembers] = useState<string[]>(['']);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addMember = () => {
    if (members.length < 20) setMembers([...members, '']);
  };

  const removeMember = (index: number) => {
    if (members.length > 1) setMembers(members.filter((_, i) => i !== index));
  };

  const updateMember = (index: number, value: string) => {
    const newMembers = [...members];
    newMembers[index] = value;
    setMembers(newMembers);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Le nom du groupe est requis';
    const validMembers = members.filter(m => m.trim());
    if (validMembers.length < 1) newErrors.members = 'Ajoutez au moins un membre';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    card: { marginTop: spacing.md },
    label: { color: colors.textPrimary, fontSize: 14, fontWeight: '500', marginBottom: spacing.xs },
    currencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
    currencyOption: { flex: 1, minWidth: '30%', padding: spacing.sm, borderRadius: borderRadius.md, backgroundColor: colors.surfaceLight, alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
    currencySelected: { borderColor: colors.primary, backgroundColor: colors.primaryDark + '20' },
    currencyFlag: { fontSize: 20, fontWeight: '700', marginBottom: 2 },
    currencySymbol: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
    currencyName: { color: colors.textSecondary, fontSize: 10, marginTop: 2 },
    currencyTextSelected: { color: colors.primary },
    sectionTitle: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
    memberRow: { flexDirection: 'row', alignItems: 'center' },
    memberInput: { flex: 1 },
    removeButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.error + '20', alignItems: 'center', justifyContent: 'center', marginLeft: spacing.sm, marginBottom: spacing.md },
    removeButtonText: { color: colors.error, fontSize: 16, fontWeight: '600' },
    errorText: { color: colors.error, fontSize: 12, marginTop: -spacing.sm, marginBottom: spacing.sm },
    addMemberButton: { marginTop: spacing.sm },
    bottomPadding: { height: 100 },
    footer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.md, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
    createButton: { width: '100%' },
  });

  const handleCreate = async () => {
    if (!isOnline) {
      Alert.alert('Hors ligne', 'Vous ne pouvez pas créer de groupe sans connexion internet.');
      return;
    }
    if (!validate()) return;
    const validMembers = members.filter(m => m.trim());
    const groupId = await createGroup(name.trim(), currency, validMembers);
    if (groupId) {
      router.back();
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Card style={styles.card}>
          <Input label="Nom du groupe" value={name} onChangeText={setName} placeholder="Voyage entre amis, Coloc..." error={errors.name} />
          <Input label="Description (optionnel)" value={description} onChangeText={setDescription} placeholder="Description de votre groupe" />

          <Text style={styles.label}>Devise</Text>
          <View style={styles.currencyGrid}>
            {CURRENCIES.map(curr => (
              <TouchableOpacity key={curr.code} style={[styles.currencyOption, currency === curr.code && styles.currencySelected]} onPress={() => setCurrency(curr.code)}>
                <Text style={styles.currencyFlag}>{curr.flag}</Text>
                <Text style={[styles.currencySymbol, currency === curr.code && styles.currencyTextSelected]}>{curr.symbol}</Text>
                <Text style={[styles.currencyName, currency === curr.code && styles.currencyTextSelected]}>{curr.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Text style={styles.sectionTitle}>Membres</Text>
        
        {members.map((member, index) => (
          <View key={index} style={styles.memberRow}>
            <View style={styles.memberInput}>
              <Input value={member} onChangeText={(value) => updateMember(index, value)} placeholder={`Membre ${index + 1}`} />
            </View>
            {members.length > 1 && (
              <TouchableOpacity style={styles.removeButton} onPress={() => removeMember(index)}>
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        {errors.members && <Text style={styles.errorText}>{errors.members}</Text>}

        <Button title="Ajouter un membre" onPress={addMember} variant="ghost" style={styles.addMemberButton} />

        <View style={styles.bottomPadding} />
      </ScrollView>

      <View style={styles.footer}>
        <Button 
          title="Créer le groupe" 
          onPress={handleCreate} 
          size="large" 
          style={styles.createButton}
          disabled={!isOnline}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
