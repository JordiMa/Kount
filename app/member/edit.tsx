import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { Button, Input, Card, Avatar } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';

export default function EditMemberScreen() {
  const colors = useColors();
  const { groupId, memberId } = useLocalSearchParams<{ groupId: string; memberId: string }>();
  const router = useRouter();
  
  const group = useStore(state => state.groups.find(g => g.id === groupId));
  const member = group?.members.find(m => m.id === memberId);
  const updateMember = useStore(state => state.updateMember);
  const removeMember = useStore(state => state.removeMember);

  const [name, setName] = useState(member?.name || '');

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    avatarContainer: { alignItems: 'center', paddingVertical: spacing.xl },
    card: { marginBottom: spacing.lg },
    saveButton: { marginTop: spacing.md },
    deleteButton: { marginTop: spacing.md },
    errorText: { color: colors.error, fontSize: 16, textAlign: 'center', marginTop: spacing.xl },
  });

  if (!group || !member) {
    return <View style={styles.container}><Text style={styles.errorText}>Membre non trouvé</Text></View>;
  }

  const handleSave = () => {
    if (!name.trim()) return;
    updateMember(group.id, member.id, name.trim());
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer le membre',
      `Êtes-vous sûr de vouloir supprimer ${member.name} ? Cette action est irréversible.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive', 
          onPress: () => {
            removeMember(group.id, member.id);
            router.back();
          } 
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarContainer}>
          <Avatar name={member.name} color={member.avatarColor} size="large" />
        </View>

        <Card style={styles.card}>
          <Input
            label="Nom du membre"
            value={name}
            onChangeText={setName}
            placeholder="Nom du membre"
          />
        </Card>

        <Button
          title="Enregistrer"
          onPress={handleSave}
          size="large"
          style={styles.saveButton}
        />

        <Button
          title="Supprimer ce membre"
          onPress={handleDelete}
          variant="danger"
          size="large"
          style={styles.deleteButton}
        />
      </ScrollView>
    </View>
  );
}
