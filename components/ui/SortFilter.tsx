import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { SortOption, filterExpenses } from '../../lib/utils';
import { Member } from '../../lib/types';

interface SortFilterProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  memberFilter?: string;
  onMemberFilterChange: (memberId: string | undefined) => void;
  members: Member[];
  onApply: () => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'date_desc', label: 'Plus récent' },
  { value: 'date_asc', label: 'Plus ancien' },
  { value: 'amount_desc', label: 'Montant décroissant' },
  { value: 'amount_asc', label: 'Montant croissant' },
];

export const SortFilter: React.FC<SortFilterProps> = ({
  sortBy,
  onSortChange,
  memberFilter,
  onMemberFilterChange,
  members,
  onApply,
}) => {
  const colors = useColors();
  const [showModal, setShowModal] = useState(false);
  const [tempSort, setTempSort] = useState(sortBy);
  const [tempMember, setTempMember] = useState(memberFilter);

  const styles = StyleSheet.create({
    container: {
      marginBottom: spacing.sm,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      padding: spacing.sm,
      borderRadius: borderRadius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonText: {
      color: colors.textPrimary,
      fontSize: 14,
      flex: 1,
    },
    badge: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      minWidth: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeText: {
      color: '#fff',
      fontSize: 12,
      fontWeight: '600',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: borderRadius.xl,
      borderTopRightRadius: borderRadius.xl,
      padding: spacing.md,
      paddingBottom: 40,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    modalTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '600',
    },
    cancelText: {
      color: colors.textSecondary,
      fontSize: 16,
    },
    applyText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },
    sectionLabel: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
      marginTop: spacing.md,
      marginBottom: spacing.sm,
      textTransform: 'uppercase',
    },
    optionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    option: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceLight,
    },
    optionSelected: {
      backgroundColor: colors.primary,
    },
    optionText: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    optionTextSelected: {
      color: '#fff',
      fontWeight: '600',
    },
    membersGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    memberOption: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceLight,
    },
    memberOptionSelected: {
      backgroundColor: colors.primary,
    },
    memberText: {
      color: colors.textSecondary,
      fontSize: 14,
    },
    memberTextSelected: {
      color: '#fff',
      fontWeight: '600',
    },
    resetButton: {
      marginTop: spacing.lg,
      alignItems: 'center',
    },
    resetText: {
      color: colors.error,
      fontSize: 14,
    },
  });

  const handleApply = () => {
    onSortChange(tempSort);
    onMemberFilterChange(tempMember);
    setShowModal(false);
    onApply();
  };

  const activeFiltersCount = (memberFilter ? 1 : 0);

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={() => setShowModal(true)}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textPrimary} style={{ marginRight: spacing.xs }} />
        <Text style={styles.buttonText}>Trier/Filtrer</Text>
        {activeFiltersCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activeFiltersCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Trier et Filtrer</Text>
              <TouchableOpacity onPress={handleApply}>
                <Text style={styles.applyText}>Appliquer</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionLabel}>Trier par</Text>
            <View style={styles.optionsRow}>
              {SORT_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.option, tempSort === option.value && styles.optionSelected]}
                  onPress={() => setTempSort(option.value)}
                >
                  <Text style={[styles.optionText, tempSort === option.value && styles.optionTextSelected]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Filtrer par membre</Text>
            <View style={styles.membersGrid}>
              <TouchableOpacity
                style={[styles.memberOption, !tempMember && styles.memberOptionSelected]}
                onPress={() => setTempMember(undefined)}
              >
                <Text style={[styles.memberText, !tempMember && styles.memberTextSelected]}>Tous</Text>
              </TouchableOpacity>
              {members.map(member => (
                <TouchableOpacity
                  key={member.id}
                  style={[styles.memberOption, tempMember === member.id && styles.memberOptionSelected]}
                  onPress={() => setTempMember(member.id)}
                >
                  <Text style={[styles.memberText, tempMember === member.id && styles.memberTextSelected]}>
                    {member.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {(tempSort !== sortBy || tempMember !== memberFilter) && (
              <TouchableOpacity style={styles.resetButton} onPress={() => { setTempSort('date_desc'); setTempMember(undefined); }}>
                <Text style={styles.resetText}>Réinitialiser les filtres</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};
