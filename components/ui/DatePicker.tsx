import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface DatePickerProps {
  value: number;
  onChange: (date: number) => void;
  label?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, label }) => {
  const colors = useColors();
  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date(value));

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  const styles = StyleSheet.create({
    container: { marginBottom: spacing.md },
    label: { color: colors.textPrimary, fontSize: 14, fontWeight: '500', marginBottom: spacing.xs },
    picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surfaceLight, borderRadius: borderRadius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
    pickerText: { color: colors.textPrimary, fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: colors.surface, borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl, paddingBottom: 40 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
    modalTitle: { color: colors.textPrimary, fontSize: 17, fontWeight: '600' },
    cancelText: { color: colors.textSecondary, fontSize: 16 },
    confirmText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
    pickerContainer: { flexDirection: 'row', padding: spacing.md, height: 200 },
    pickerColumn: { flex: 1, alignItems: 'center' },
    columnLabel: { color: colors.textSecondary, fontSize: 12, marginBottom: spacing.sm },
    scrollColumn: { flex: 1, width: '100%' },
    pickerItem: { padding: spacing.xs, alignItems: 'center' },
    pickerItemSelected: { backgroundColor: colors.primary, borderRadius: borderRadius.sm },
    pickerItemText: { color: colors.textSecondary, fontSize: 14 },
    pickerItemTextSelected: { color: '#fff', fontWeight: '600' },
  });

  const handleConfirm = () => {
    onChange(selectedDate.getTime());
    setShowPicker(false);
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(true)}>
        <Text style={styles.pickerText}>{format(new Date(value), 'd MMMM yyyy', { locale: fr })}</Text>
        <MaterialCommunityIcons name="calendar" size={20} color={colors.textSecondary} />
      </TouchableOpacity>

      <Modal visible={showPicker} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Text style={styles.cancelText}>Annuler</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Choisir une date</Text>
              <TouchableOpacity onPress={handleConfirm}>
                <Text style={styles.confirmText}>OK</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.pickerContainer}>
              <View style={styles.pickerColumn}>
                <Text style={styles.columnLabel}>Jour</Text>
                <View style={styles.scrollColumn}>
                  {days.map(day => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.pickerItem, selectedDate.getDate() === day && styles.pickerItemSelected]}
                      onPress={() => setSelectedDate(new Date(selectedDate.setDate(day)))}
                    >
                      <Text style={[styles.pickerItemText, selectedDate.getDate() === day && styles.pickerItemTextSelected]}>{day}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.pickerColumn}>
                <Text style={styles.columnLabel}>Mois</Text>
                <View style={styles.scrollColumn}>
                  {months.map((month, index) => (
                    <TouchableOpacity
                      key={month}
                      style={[styles.pickerItem, selectedDate.getMonth() === index && styles.pickerItemSelected]}
                      onPress={() => setSelectedDate(new Date(selectedDate.setMonth(index)))}
                    >
                      <Text style={[styles.pickerItemText, selectedDate.getMonth() === index && styles.pickerItemTextSelected]}>{month.slice(0, 3)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.pickerColumn}>
                <Text style={styles.columnLabel}>Année</Text>
                <View style={styles.scrollColumn}>
                  {years.map(year => (
                    <TouchableOpacity
                      key={year}
                      style={[styles.pickerItem, selectedDate.getFullYear() === year && styles.pickerItemSelected]}
                      onPress={() => setSelectedDate(new Date(selectedDate.setFullYear(year)))}
                    >
                      <Text style={[styles.pickerItemText, selectedDate.getFullYear() === year && styles.pickerItemTextSelected]}>{year}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
