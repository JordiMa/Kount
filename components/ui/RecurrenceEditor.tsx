import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';
import { RecurrenceFrequency, RecurringExpensePattern } from '../../lib/types';
import { Button } from './Button';
import { DatePicker } from './DatePicker';

interface RecurrenceEditorProps {
  value?: RecurringExpensePattern;
  onChange: (pattern: RecurringExpensePattern | undefined) => void;
}

const FREQUENCIES: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'daily', label: 'Quotidien' },
  { value: 'weekly', label: 'Hebdomadaire' },
  { value: 'biweekly', label: 'Bimensuel' },
  { value: 'monthly', label: 'Mensuel' },
  { value: 'yearly', label: 'Annuel' },
];

export const RecurrenceEditor: React.FC<RecurrenceEditorProps> = ({ value, onChange }) => {
  const colors = useColors();
  const [isRecurring, setIsRecurring] = useState(!!value);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(value?.frequency || 'weekly');
  const [hasEndDate, setHasEndDate] = useState(!!value?.endDate);
  const [endDate, setEndDate] = useState(value?.endDate || Date.now() + 365 * 24 * 60 * 60 * 1000);
  const [hasMaxOccurrences, setHasMaxOccurrences] = useState(!!value?.maxOccurrences);
  const [maxOccurrences, setMaxOccurrences] = useState(value?.maxOccurrences || 12);

  const handleToggleRecurring = (enabled: boolean) => {
    setIsRecurring(enabled);
    if (enabled) {
      onChange({ frequency, endDate: hasEndDate ? endDate : undefined, maxOccurrences: hasMaxOccurrences ? maxOccurrences : undefined });
    } else {
      onChange(undefined);
    }
  };

  const handleFrequencyChange = (newFrequency: RecurrenceFrequency) => {
    setFrequency(newFrequency);
    if (isRecurring) {
      onChange({
        frequency: newFrequency,
        endDate: hasEndDate ? endDate : undefined,
        maxOccurrences: hasMaxOccurrences ? maxOccurrences : undefined,
      });
    }
  };

  const handleEndDateChange = (newDate: number) => {
    setEndDate(newDate);
    if (isRecurring && hasEndDate) {
      onChange({
        frequency,
        endDate: newDate,
        maxOccurrences: hasMaxOccurrences ? maxOccurrences : undefined,
      });
    }
  };

  const styles = StyleSheet.create({
    container: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md, marginTop: spacing.md },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    title: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
    section: { marginBottom: spacing.md },
    sectionLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'uppercase' },
    frequencyGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    frequencyButton: { flex: 1, minWidth: '45%', paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: borderRadius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceLight },
    frequencyButtonSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
    frequencyText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
    frequencyTextSelected: { color: '#fff', fontWeight: '600' },
    optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
    optionLabel: { color: colors.textPrimary, fontSize: 14 },
    infoText: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.sm, fontStyle: 'italic' },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dépense Récurrente</Text>
        <Switch value={isRecurring} onValueChange={handleToggleRecurring} />
      </View>

      {isRecurring && (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Fréquence</Text>
            <View style={styles.frequencyGrid}>
              {FREQUENCIES.map(freq => (
                <TouchableOpacity
                  key={freq.value}
                  style={[styles.frequencyButton, frequency === freq.value && styles.frequencyButtonSelected]}
                  onPress={() => handleFrequencyChange(freq.value)}
                >
                  <Text style={[styles.frequencyText, frequency === freq.value && styles.frequencyTextSelected]}>
                    {freq.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Définir une date de fin</Text>
              <Switch value={hasEndDate} onValueChange={setHasEndDate} />
            </View>
            {hasEndDate && (
              <>
                <DatePicker value={endDate} onChange={handleEndDateChange} />
                <Text style={styles.infoText}>
                  La dépense arrêtera de se répéter après cette date
                </Text>
              </>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Limiter le nombre de fois</Text>
              <Switch value={hasMaxOccurrences} onValueChange={setHasMaxOccurrences} />
            </View>
            {hasMaxOccurrences && (
              <>
                <View style={styles.optionRow}>
                  <TouchableOpacity onPress={() => setMaxOccurrences(Math.max(1, maxOccurrences - 1))}>
                    <Text style={{ color: colors.primary, fontSize: 18 }}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.optionLabel}>{maxOccurrences} occurrences</Text>
                  <TouchableOpacity onPress={() => setMaxOccurrences(maxOccurrences + 1)}>
                    <Text style={{ color: colors.primary, fontSize: 18 }}>+</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.infoText}>
                  La dépense se répétera seulement {maxOccurrences} fois
                </Text>
              </>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
};
