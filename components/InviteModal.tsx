import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Share, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../lib/useTheme';
import { spacing, borderRadius } from '../lib/theme';
import { formatInviteCode, generateDeepLink, getInviteCodeStatus } from '../lib/inviteUtils';
import { Card, Button, Input } from './ui';

interface InviteModalProps {
  visible: boolean;
  groupId: string;
  groupName: string;
  inviteCode?: any;
  recoveryCode?: string;
  onCreateCode: (options?: { expirationDays?: number; usageLimit?: number }) => void;
  onRevokeCode: () => void;
  onJoinWithCode: (code: string, memberName: string) => boolean;
  onClose: () => void;
}

export const InviteModal: React.FC<InviteModalProps> = ({
  visible,
  groupId,
  groupName,
  inviteCode,
  recoveryCode,
  onCreateCode,
  onRevokeCode,
  onJoinWithCode,
  onClose,
}) => {
  const colors = useColors();
  const [tab, setTab] = useState<'share' | 'join'>('share');
  const [joinCode, setJoinCode] = useState('');
  const [memberName, setMemberName] = useState('');
  const [showOptions, setShowOptions] = useState(false);
  const [expirationDays, setExpirationDays] = useState<string>('7');
  const [usageLimit, setUsageLimit] = useState<string>('');

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    content: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, padding: spacing.lg, maxHeight: '80%' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
    title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
    closeButton: { padding: spacing.sm },
    tabs: { flexDirection: 'row', backgroundColor: colors.surfaceLight, borderRadius: borderRadius.md, padding: 4, marginBottom: spacing.lg },
    tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: borderRadius.sm },
    activeTab: { backgroundColor: colors.primary },
    tabText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
    activeTabText: { color: '#fff' },
    section: { marginBottom: spacing.lg },
    sectionLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase' },
    codeBox: { backgroundColor: colors.surfaceLight, borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.sm, alignItems: 'center', borderWidth: 2, borderColor: colors.primary },
    codeText: { color: colors.primary, fontSize: 24, fontWeight: '700', letterSpacing: 2, marginBottom: spacing.sm },
    codeStatus: { color: colors.textSecondary, fontSize: 11 },
    buttonGroup: { gap: spacing.sm },
    row: { flexDirection: 'row', gap: spacing.sm },
    flexButton: { flex: 1 },
    optionsContainer: { backgroundColor: colors.surfaceLight, borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.lg },
    optionRow: { marginBottom: spacing.md },
    optionLabel: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', marginBottom: spacing.xs },
    joinButtonGroup: { gap: spacing.sm },
    recoveryBox: { backgroundColor: colors.warning + '20', borderRadius: borderRadius.md, padding: spacing.md, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.warning },
    recoveryTitle: { color: colors.warning, fontSize: 12, fontWeight: '700', marginBottom: spacing.xs },
    recoveryText: { color: colors.warning, fontSize: 14, fontWeight: '600', letterSpacing: 1 },
    recoveryDesc: { color: colors.textSecondary, fontSize: 11, marginTop: spacing.xs },
  });

  const handleCreateCode = () => {
    onCreateCode({
      expirationDays: expirationDays ? parseInt(expirationDays) : undefined,
      usageLimit: usageLimit ? parseInt(usageLimit) : undefined,
    });
    setShowOptions(false);
  };

  const handleJoinGroup = () => {
    if (!joinCode.trim() || !memberName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un code et votre nom');
      return;
    }

    const success = onJoinWithCode(joinCode.trim().toUpperCase(), memberName.trim());
    if (success) {
      Alert.alert('Succès', `Bienvenue à ${groupName}!`);
      setJoinCode('');
      setMemberName('');
      onClose();
    } else {
      Alert.alert('Erreur', 'Code invalide ou expiré');
    }
  };

  const handleShareCode = async () => {
    if (!inviteCode) return;
    const deepLink = generateDeepLink(groupId, inviteCode.code);
    try {
      await Share.share({
        message: `Rejoins-moi sur Kount! Groupe: ${groupName}\n\nCode: ${formatInviteCode(inviteCode.code)}\n\nLien: ${deepLink}`,
        title: `Invitation Kount - ${groupName}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modal}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Inviter des personnes</Text>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <MaterialCommunityIcons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, tab === 'share' && styles.activeTab]}
              onPress={() => setTab('share')}
            >
              <Text style={[styles.tabText, tab === 'share' && styles.activeTabText]}>Partager</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'join' && styles.activeTab]}
              onPress={() => setTab('join')}
            >
              <Text style={[styles.tabText, tab === 'join' && styles.activeTabText]}>Rejoindre</Text>
            </TouchableOpacity>
          </View>

          {/* Share Tab */}
          {tab === 'share' && (
            <View>
              {/* Recovery Code - Always visible */}
              {recoveryCode && (
                <View style={styles.section}>
                  <View style={styles.recoveryBox}>
                    <Text style={styles.recoveryTitle}>CODE DE RECUPERATION</Text>
                    <Text style={styles.recoveryText}>{recoveryCode}</Text>
                    <Text style={styles.recoveryDesc}>Gardez ce code en lieu sûr. Il permet de récupérer le groupe s'il est supprimé.</Text>
                  </View>
                </View>
              )}

              {inviteCode && inviteCode.isActive ? (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Code d'invitation</Text>
                    <View style={styles.codeBox}>
                      <Text style={styles.codeText}>{formatInviteCode(inviteCode.code)}</Text>
                      <Text style={styles.codeStatus}>{getInviteCodeStatus(inviteCode)}</Text>
                    </View>
                  </View>

                  <View style={styles.section}>
                    <View style={styles.buttonGroup}>
                      <Button
                        title="Partager le lien"
                        onPress={handleShareCode}
                        variant="primary"
                        iconName="share-variant"
                      />
                      <Button
                        title="Copier le code"
                        onPress={() => {
                          // Note: Clipboard API not directly available, using Share as fallback
                          handleShareCode();
                        }}
                        variant="secondary"
                        iconName="content-copy"
                      />
                      <Button
                        title="Révoquer le code"
                        onPress={() => {
                          Alert.alert(
                            'Révoquer le code',
                            'Le code d\'invitation ne fonctionnera plus',
                            [
                              { text: 'Annuler', style: 'cancel' },
                              {
                                text: 'Révoquer',
                                style: 'destructive',
                                onPress: onRevokeCode,
                              },
                            ]
                          );
                        }}
                        variant="danger"
                        size="small"
                      />
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Créer un code d'invitation</Text>
                    {!showOptions ? (
                      <Button
                        title="Créer un nouveau code"
                        onPress={() => setShowOptions(true)}
                        variant="primary"
                        iconName="plus"
                      />
                    ) : (
                      <>
                        <View style={styles.optionsContainer}>
                          <View style={styles.optionRow}>
                            <Text style={styles.optionLabel}>Expiration (jours)</Text>
                            <Input
                              value={expirationDays}
                              onChangeText={setExpirationDays}
                              placeholder="Vide = pas d'expiration"
                              keyboardType="numeric"
                            />
                          </View>
                          <View style={styles.optionRow}>
                            <Text style={styles.optionLabel}>Limite d'utilisations</Text>
                            <Input
                              value={usageLimit}
                              onChangeText={setUsageLimit}
                              placeholder="Vide = illimité"
                              keyboardType="numeric"
                            />
                          </View>
                        </View>

                        <View style={styles.buttonGroup}>
                          <Button
                            title="Créer"
                            onPress={handleCreateCode}
                            variant="primary"
                          />
                          <Button
                            title="Annuler"
                            onPress={() => setShowOptions(false)}
                            variant="secondary"
                          />
                        </View>
                      </>
                    )}
                  </View>
                </>
              )}
            </View>
          )}

          {/* Join Tab */}
          {tab === 'join' && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Rejoindre un groupe</Text>
              <Card>
                <View style={{ gap: spacing.md }}>
                  <Input
                    value={joinCode}
                    onChangeText={setJoinCode}
                    placeholder="Code d'invitation (ex: ABC123XY)"
                    keyboardType="default"
                  />
                  <Input
                    value={memberName}
                    onChangeText={setMemberName}
                    placeholder="Votre nom"
                    keyboardType="default"
                  />
                  <Button
                    title="Rejoindre le groupe"
                    onPress={handleJoinGroup}
                    variant="primary"
                    iconName="login"
                  />
                </View>
              </Card>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};
