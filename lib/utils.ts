import { Group, Member } from './types';

export interface Balance {
  memberId: string;
  memberName: string;
  avatarColor: string;
  balance: number;
}

export interface Settlement {
  from: Member;
  to: Member;
  amount: number;
}

export const calculateBalances = (group: Group): Balance[] => {
  const balances: Map<string, number> = new Map();
  const activeMembers = group.members.filter(m => !m.deletedAt);
  const activeExpenses = group.expenses.filter(e => !e.deletedAt);

  activeMembers.forEach(member => {
    balances.set(member.id, 0);
  });

  activeExpenses.forEach(expense => {
    const currentPayerBalance = balances.get(expense.payerId) || 0;
    balances.set(expense.payerId, currentPayerBalance + expense.amount);

    expense.splits.forEach(split => {
      const currentBalance = balances.get(split.memberId) || 0;
      balances.set(split.memberId, currentBalance - split.amount);
    });
  });

  // Safely handle settlements (might be undefined for old groups)
  if (group.settlements && Array.isArray(group.settlements)) {
    group.settlements.forEach(settlement => {
      const fromBalance = balances.get(settlement.fromMemberId) || 0;
      const toBalance = balances.get(settlement.toMemberId) || 0;
      balances.set(settlement.fromMemberId, fromBalance + settlement.amount);
      balances.set(settlement.toMemberId, toBalance - settlement.amount);
    });
  }

  return activeMembers.map(member => ({
    memberId: member.id,
    memberName: member.name,
    avatarColor: member.avatarColor,
    balance: balances.get(member.id) || 0,
  }));
};

export const calculateSettlements = (group: Group): Settlement[] => {
  const balances = calculateBalances(group);
  
  const debtors = balances
    .filter(b => b.balance < -0.01)
    .map(b => ({ ...b, balance: -b.balance }))
    .sort((a, b) => b.balance - a.balance);
  
  const creditors = balances
    .filter(b => b.balance > 0.01)
    .sort((a, b) => b.balance - a.balance);

  const settlements: Settlement[] = [];
  const debtorBalances = debtors.map(d => ({ ...d }));
  const creditorBalances = creditors.map(c => ({ ...c }));

  let i = 0, j = 0;
  while (i < debtorBalances.length && j < creditorBalances.length) {
    const debtor = debtorBalances[i];
    const creditor = creditorBalances[j];
    const amount = Math.min(debtor.balance, creditor.balance);

    if (amount > 0.01) {
      const fromMember = group.members.find(m => m.id === debtor.memberId)!;
      const toMember = group.members.find(m => m.id === creditor.memberId)!;
      
      settlements.push({
        from: fromMember,
        to: toMember,
        amount,
      });
    }

    debtor.balance -= amount;
    creditor.balance -= amount;

    if (debtor.balance < 0.01) i++;
    if (creditor.balance < 0.01) j++;
  }

  return settlements;
};

export const formatCurrency = (amount: number, currency: string = 'EUR'): string => {
  const symbols: Record<string, string> = {
    EUR: '€',
    USD: '$',
    GBP: '£',
    JPY: '¥',
    CAD: 'C$',
    CHF: 'CHF',
  };
  const symbol = symbols[currency] || currency;
  return `${symbol}${Math.abs(amount).toFixed(2)}`;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export type SortOption = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';

export const sortExpenses = (expenses: any[], sortBy: SortOption) => {
  const sorted = [...expenses];
  switch (sortBy) {
    case 'date_desc':
      return sorted.sort((a, b) => b.date - a.date);
    case 'date_asc':
      return sorted.sort((a, b) => a.date - b.date);
    case 'amount_desc':
      return sorted.sort((a, b) => b.amount - a.amount);
    case 'amount_asc':
      return sorted.sort((a, b) => a.amount - b.amount);
    default:
      return sorted;
  }
};

export const filterExpenses = (expenses: any[], memberId?: string, startDate?: number, endDate?: number) => {
  return expenses.filter(expense => {
    if (memberId && !expense.splits.some((s: any) => s.memberId === memberId)) {
      return false;
    }
    if (startDate && expense.date < startDate) {
      return false;
    }
    if (endDate && expense.date > endDate) {
      return false;
    }
    return true;
  });
};

export const exportToCSV = (group: Group): string => {
  const headers = ['Date', 'Description', 'Montant', 'Payeur', 'Participants', 'Catégorie'];
  const rows = group.expenses.map(expense => {
    const payer = group.members.find(m => m.id === expense.payerId)?.name || 'Inconnu';
    const participants = expense.splits
      .map(s => {
        const member = group.members.find(m => m.id === s.memberId);
        return `${member?.name}: ${s.amount.toFixed(2)}`;
      })
      .join('; ');
    return [
      new Date(expense.date).toLocaleDateString('fr-FR'),
      expense.description,
      expense.amount.toFixed(2),
      payer,
      participants,
      expense.category,
    ];
  });
  
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
};
