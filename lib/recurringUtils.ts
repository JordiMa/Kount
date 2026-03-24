import { Expense, RecurringExpensePattern, RecurrenceFrequency } from './types';

/**
 * Get the next occurrence date for a recurring expense
 */
export const getNextOccurrenceDate = (baseDate: number, frequency: RecurrenceFrequency): number => {
  const date = new Date(baseDate);
  
  switch (frequency) {
    case 'daily':
      date.setDate(date.getDate() + 1);
      break;
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'biweekly':
      date.setDate(date.getDate() + 14);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  
  return date.getTime();
};

/**
 * Get human-readable frequency label
 */
export const getFrequencyLabel = (frequency: RecurrenceFrequency): string => {
  const labels: Record<RecurrenceFrequency, string> = {
    daily: 'Quotidien',
    weekly: 'Hebdomadaire',
    biweekly: 'Bimensuel',
    monthly: 'Mensuel',
    yearly: 'Annuel',
  };
  return labels[frequency];
};

/**
 * Generate recurring expenses for a given period
 * Returns an array of expense objects for all future occurrences
 */
export const generateRecurringExpenses = (
  parentExpense: Expense & { recurring: RecurringExpensePattern },
  startDate: number = Date.now(),
  endDate: number = startDate + 365 * 24 * 60 * 60 * 1000 // 1 year by default
): Expense[] => {
  const { recurring } = parentExpense;
  const generatedExpenses: Expense[] = [];
  
  let currentDate = startDate;
  let occurrenceIndex = 0;
  
  while (
    currentDate <= endDate &&
    (!recurring.endDate || currentDate <= recurring.endDate) &&
    (!recurring.maxOccurrences || occurrenceIndex < recurring.maxOccurrences)
  ) {
    const generatedExpense: Expense = {
      ...parentExpense,
      id: `${parentExpense.id}_occurrence_${occurrenceIndex}`,
      date: currentDate,
      recurringParentId: parentExpense.id,
      occurrenceIndex,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      // Don't inherit the recurring property for generated expenses
      recurring: undefined,
    };
    
    generatedExpenses.push(generatedExpense);
    
    currentDate = getNextOccurrenceDate(currentDate, recurring.frequency);
    occurrenceIndex++;
  }
  
  return generatedExpenses;
};

/**
 * Check if an expense should have new occurrences generated
 * Returns true if the parent recurring expense hasn't generated instances for this period yet
 */
export const shouldGenerateNewOccurrences = (
  parentExpense: Expense,
  lastGeneratedDate: number
): boolean => {
  if (!parentExpense.recurring) return false;
  
  const { frequency, endDate, maxOccurrences } = parentExpense.recurring;
  
  // If there's an end date and we've passed it, don't generate new ones
  if (endDate && Date.now() > endDate) return false;
  
  // If we have reached max occurrences, don't generate new ones
  // (This would require tracking occurrences separately)
  
  // Otherwise, check if we should generate new occurrences
  // based on the frequency
  const nextExpectedDate = getNextOccurrenceDate(lastGeneratedDate, frequency);
  return Date.now() >= nextExpectedDate;
};

/**
 * Format a recurring expense description for display
 */
export const formatRecurringDescription = (expense: Expense): string => {
  if (!expense.recurring) return expense.description;
  
  const frequency = getFrequencyLabel(expense.recurring.frequency);
  return `${expense.description} (${frequency})`;
};

/**
 * Get the recurrence summary for an expense
 */
export const getRecurrenceSummary = (recurring: RecurringExpensePattern): string => {
  const frequency = getFrequencyLabel(recurring.frequency);
  const parts = [frequency];
  
  if (recurring.endDate) {
    const endDateStr = new Date(recurring.endDate).toLocaleDateString('fr-FR');
    parts.push(`jusqu'au ${endDateStr}`);
  }
  
  if (recurring.maxOccurrences) {
    parts.push(`${recurring.maxOccurrences} occurrences`);
  }
  
  return parts.join(' • ');
};
