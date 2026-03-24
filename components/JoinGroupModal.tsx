import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../lib/useTheme';
import { spacing, borderRadius } from '../lib/theme';
import { useStore } from '../lib/store';
import { Button, Input } from './ui';

interface JoinGroupModalProps {
  visible: boolean;
  onJoinWithCode: (code: string, memberName: string) => Promise<boolean>;
  onJoinWithRecovery: (code: string, memberName: string) => Promise<boolean>;
  onClose: () => void;
}

export const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  visible,
  onJoinWithCode,
  onJoinWithRecovery,
  onClose,
}) => {
  const colors = useColors();
const [joinCode, setJoinCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [memberName, setMemberName] = useState('');
  const [loading, setLoading] = useState(false);
  const [useRecovery, setUseRecovery] = useState(false);
  const [storeReady, setStoreReady] = useState(false);
  
  // Subscribe to store to check if groups are loaded
  const groups = useStore(state => state.groups);

  useEffect(() => {
    // Wait for store to be hydrated
    const timer = setTimeout(() => {
      setStoreReady(true);
      console.log('Store is ready, groups count:', groups.length);
    }, 200);

    return () => clearTimeout(timer);
  }, [visible, groups.length]);

  const styles = StyleSheet.create({
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'flex-end',
    },
    content: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: borderRadius.xl,
      borderTopRightRadius: borderRadius.xl,
      padding: spacing.lg,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
    },
    closeButton: {
      padding: spacing.sm,
    },
    section: {
      marginBottom: spacing.lg,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '600',
      marginBottom: spacing.sm,
    },
    description: {
      color: colors.textSecondary,
      fontSize: 12,
      marginBottom: spacing.md,
      lineHeight: 18,
    },
    inputGroup: {
      gap: spacing.md,
    },
    buttonGroup: {
      gap: spacing.sm,
    },
    loadingContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.lg,
    },
    tabButton: {
      flex: 1,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.sm,
      alignItems: 'center',
      backgroundColor: colors.surfaceLight,
      borderRadius: borderRadius.md,
    },
    tabButtonActive: {
      backgroundColor: colors.primary,
    },
    tabButtonText: {
      color: colors.textSecondary,
      fontWeight: '600',
      fontSize: 13,
    },
    tabButtonTextActive: {
      color: '#fff',
    },
  });

  const handleJoin = async () => {
    if (!memberName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer votre nom');
      return;
    }

    const code = useRecovery ? recoveryCode.trim() : joinCode.trim();
    if (!code) {
      Alert.alert('Erreur', 'Veuillez entrer un code');
      return;
    }

    if (!storeReady) {
      Alert.alert('Erreur', 'L\'application se charge encore. Patiente un moment et réessaie.');
      return;
    }

    console.log('=== JOIN GROUP DEBUG ===');
    console.log('Code entered:', code.toUpperCase());
    console.log('Member name:', memberName.trim());
    console.log('Using recovery:', useRecovery);

    setLoading(true);
    try {
      const success = useRecovery 
        ? await onJoinWithRecovery(code.toUpperCase(), memberName.trim())
        : await onJoinWithCode(code.toUpperCase(), memberName.trim());
      console.log('Join result:', success);
      
      if (success) {
        Alert.alert('Succès', useRecovery ? 'Groupe récupéré avec succès!' : 'Vous avez rejoint le groupe!');
        setJoinCode('');
        setRecoveryCode('');
        setMemberName('');
        setUseRecovery(false);
        onClose();
      } else {
        Alert.alert('Erreur', 'Code invalide ou expiré. Vérifiez le code et réessayez.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent={true} animationType="slide">
      <KeyboardAvoidingView 
        style={styles.modal}
        behavior="padding"
        keyboardVerticalOffset={-40}
      >
        <ScrollView 
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <Text style={styles.title}>Rejoindre un groupe</Text>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {!storeReady ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: colors.textSecondary, marginTop: spacing.md }}>
                  Chargement des données...
                </Text>
              </View>
            ) : (
              <>
                <View style={[styles.section, { flexDirection: 'row', gap: spacing.sm }]}>
                  <TouchableOpacity 
                    style={[styles.tabButton, !useRecovery && styles.tabButtonActive]}
                    onPress={() => setUseRecovery(false)}
                  >
                    <Text style={[styles.tabButtonText, !useRecovery && styles.tabButtonTextActive]}>
                      Invitation
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.tabButton, useRecovery && styles.tabButtonActive]}
                    onPress={() => setUseRecovery(true)}
                  >
                    <Text style={[styles.tabButtonText, useRecovery && styles.tabButtonTextActive]}>
                      Récupération
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.section}>
                  <Text style={styles.description}>
                    {useRecovery 
                      ? 'Utilisez le code de récupération pour restaurer un groupe supprimé.'
                      : 'Entrez le code d\'invitation que vous avez reçu d\'un ami.'}
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.section}>
                    <Text style={styles.label}>
                      {useRecovery ? 'Code de récupération' : 'Code d\'invitation'}
                    </Text>
                    <Input
                      placeholder={useRecovery ? "Ex: ABCDEFGH" : "Ex: ABC12345"}
                      value={useRecovery ? recoveryCode : joinCode}
                      onChangeText={useRecovery ? setRecoveryCode : setJoinCode}
                      autoCapitalize="characters"
                      editable={!loading}
                    />
                  </View>

                  <View style={styles.section}>
                    <Text style={styles.label}>Votre nom</Text>
                    <Input
                      placeholder="Entrez votre nom"
                      value={memberName}
                      onChangeText={setMemberName}
                      editable={!loading}
                    />
                  </View>
                </View>

                <View style={[styles.section, styles.buttonGroup]}>
                  <Button
                    title="Rejoindre le groupe"
                    onPress={handleJoin}
                    loading={loading}
                    variant="primary"
                  />
                  <Button
                    title="Annuler"
                    onPress={onClose}
                    variant="secondary"
                  />
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};
