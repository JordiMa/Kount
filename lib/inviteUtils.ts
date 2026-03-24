/**
 * Utilities for managing group invitations
 */

import { InviteCode } from './types';

/**
 * Generate a random alphanumeric code
 */
export const generateInviteCode = (length: number = 8): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Create a new invite code configuration
 */
export const createInviteCode = (options?: {
  expirationDays?: number;
  usageLimit?: number;
}): InviteCode => {
  const now = Date.now();
  return {
    code: generateInviteCode(8),
    createdAt: now,
    expiresAt: options?.expirationDays 
      ? now + options.expirationDays * 24 * 60 * 60 * 1000 
      : undefined,
    usageLimit: options?.usageLimit,
    usageCount: 0,
    isActive: true,
  };
};

/**
 * Normalize invite code (remove dashes)
 */
export const normalizeInviteCode = (code: string): string => {
  return code.toUpperCase().replace(/-/g, '');
};

/**
 * Check if an invite code is still valid
 */
export const isInviteCodeValid = (code: InviteCode): boolean => {
  if (!code.isActive) return false;
  
  // Check expiration
  if (code.expiresAt && Date.now() > code.expiresAt) {
    return false;
  }
  
  // Check usage limit
  if (code.usageLimit && code.usageCount >= code.usageLimit) {
    return false;
  }
  
  return true;
};

/**
 * Increment usage count
 */
export const incrementInviteUsage = (code: InviteCode): InviteCode => {
  return {
    ...code,
    usageCount: code.usageCount + 1,
  };
};

/**
 * Generate a deep link for sharing
 */
export const generateDeepLink = (groupId: string, code: string): string => {
  return `kount://invite/${groupId}/${code}`;
};

/**
 * Parse a deep link to extract groupId and code
 */
export const parseInviteDeepLink = (url: string): { groupId: string; code: string } | null => {
  const match = url.match(/kount:\/\/invite\/([^/]+)\/([^/]+)/);
  if (!match) return null;
  return {
    groupId: match[1],
    code: match[2],
  };
};

/**
 * Format invite code for display (e.g., ABCDEFGHIJ → ABCDE-FGHIJ)
 */
export const formatInviteCode = (code: string): string => {
  const normalized = normalizeInviteCode(code);
  if (normalized.length <= 5) return normalized;
  // Split in the middle: ABCDE-FGHIJ for 10 chars
  const mid = Math.floor(normalized.length / 2);
  return `${normalized.substring(0, mid)}-${normalized.substring(mid)}`;
};

/**
 * Get status text for an invite code
 */
export const getInviteCodeStatus = (code: InviteCode): string => {
  if (!code.isActive) return 'Désactivé';
  
  if (code.expiresAt) {
    const daysLeft = Math.ceil((code.expiresAt - Date.now()) / (24 * 60 * 60 * 1000));
    if (daysLeft <= 0) return 'Expiré';
    if (daysLeft === 1) return 'Expire demain';
    return `Expire dans ${daysLeft}j`;
  }
  
  if (code.usageLimit) {
    const remaining = code.usageLimit - code.usageCount;
    if (remaining === 0) return 'Limite atteinte';
    return `${remaining}/${code.usageLimit} utilisations`;
  }
  
  return 'Actif';
};
