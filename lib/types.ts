export interface Member {
  id: string;
  name: string;
  avatarColor: string;
  createdAt?: number;
  updatedAt?: number;
  deletedAt?: number; // Soft delete timestamp
}

export interface ExpenseSplit {
  memberId: string;
  amount: number;
}

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'yearly';

export interface RecurringExpensePattern {
  frequency: RecurrenceFrequency;
  endDate?: number; // Optional end date for the recurrence
  maxOccurrences?: number; // Optional max number of occurrences
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  payerId: string;
  splits: ExpenseSplit[];
  date: number;
  category: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number; // Soft delete timestamp
  // Recurring expense fields
  recurring?: RecurringExpensePattern;
  recurringParentId?: string; // If this is a generated recurring expense
  occurrenceIndex?: number; // Which occurrence this is (0-based)
}

export interface InviteCode {
  code: string; // 8-10 caractères alphanumériques
  createdAt: number;
  expiresAt?: number; // Optional expiration date
  usageLimit?: number; // Optional max uses (null = unlimited)
  usageCount: number; // Nombre de fois utilisé
  isActive: boolean;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  currency: string;
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  recurringExpenses?: Expense[]; // Parent recurring expenses (templates)
  inviteCode?: InviteCode; // Configuration d'invitation du groupe
  recoveryCode?: string; // Code de récupération d'urgence
  createdAt: number;
  updatedAt: number;
  syncedAt: number | null;
  deletedAt?: number; // Soft delete timestamp
}

export interface Settlement {
  id: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  date: number;
  note?: string;
  createdAt?: number;
  updatedAt?: number;
  deletedAt?: number; // Soft delete timestamp
}

export interface Activity {
  id: string;
  type: 'expense_added' | 'member_joined' | 'group_created' | 'settlement' | 'expense_deleted' | 'member_removed';
  groupId: string;
  groupName: string;
  description: string;
  timestamp: number;
}

export interface SyncQueueItem {
  id: string;
  action: 'create' | 'update' | 'delete';
  entityType: 'group' | 'expense' | 'member' | 'settlement';
  entityId: string;
  data: any;
  timestamp: number;
}

export interface Category {
  id: string;
  name: string;
  emoji: string; // Fallback emoji
  icon: string; // Material Design icon name
  color: string; // Hex color code
}

export const CATEGORIES: Category[] = [
  { id: 'food', name: 'Nourriture', emoji: '🍔', icon: 'silverware-fork-knife', color: '#F97316' },
  { id: 'transport', name: 'Transport', emoji: '🚗', icon: 'car', color: '#3B82F6' },
  { id: 'housing', name: 'Logement', emoji: '🏠', icon: 'home', color: '#8B5CF6' },
  { id: 'entertainment', name: 'Loisirs', emoji: '🎬', icon: 'movie', color: '#EC4899' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️', icon: 'shopping', color: '#F59E0B' },
  { id: 'health', name: 'Santé', emoji: '💊', icon: 'pill', color: '#EF4444' },
  { id: 'utilities', name: 'Factures', emoji: '💡', icon: 'lightbulb', color: '#22C55E' },
  { id: 'travel', name: 'Voyage', emoji: '✈️', icon: 'airplane', color: '#06B6D4' },
  { id: 'education', name: 'Éducation', emoji: '📚', icon: 'book', color: '#6366F1' },
  { id: 'other', name: 'Autre', emoji: '📦', icon: 'package', color: '#94A3B8' },
];

export const CURRENCIES = [
  { code: 'EUR', symbol: '€', name: 'Euro', flag: 'EUR' },
  { code: 'USD', symbol: '$', name: 'Dollar US', flag: 'USD' },
  { code: 'GBP', symbol: '£', name: 'Livre Sterling', flag: 'GBP' },
  { code: 'CHF', symbol: 'CHF', name: 'Franc Suisse', flag: 'CHF' },
  { code: 'JPY', symbol: '¥', name: 'Yen Japonais', flag: 'JPY' },
  { code: 'CAD', symbol: 'C$', name: 'Dollar Canadien', flag: 'CAD' },
];
