/**
 * Icon mappings for the app
 * Uses Material Design Icons from @expo/vector-icons
 */

export type IconName = 
  | 'groups' 
  | 'activity' 
  | 'settings' 
  | 'add' 
  | 'back'
  | 'search'
  | 'menu'
  | 'check'
  | 'close'
  | 'edit'
  | 'delete'
  | 'more';

/**
 * Material Community Icons mapping
 * Reference: https://pictogrammers.com/library/mdi/
 */
export const getIconName = (key: string): string => {
  const iconMap: Record<string, string> = {
    // Navigation
    groups: 'account-multiple',      // People icon
    activity: 'history',               // History/Activity icon
    settings: 'cog',                   // Settings icon
    
    // Actions
    add: 'plus',
    back: 'chevron-left',
    search: 'magnify',
    menu: 'menu',
    check: 'check',
    close: 'close',
    edit: 'pencil',
    delete: 'trash-can',
    more: 'dots-vertical',
  };
  
  return iconMap[key] || 'help-circle';
};

/**
 * Emoji fallbacks for categories and other places
 */
export const categoryEmojis: Record<string, string> = {
  food: '🍔',
  transport: '🚗',
  housing: '🏠',
  entertainment: '🎬',
  shopping: '🛍️',
  health: '💊',
  utilities: '💡',
  travel: '✈️',
  education: '📚',
  other: '📦',
};

/**
 * Activity type emojis
 */
export const activityEmojis: Record<string, string> = {
  expense_added: '➕',
  settlement_marked: '✅',
  group_created: '👥',
  member_added: '👤',
  member_removed: '❌',
};

/**
 * Get emoji with fallback for missing characters
 * This helps handle emoji rendering issues
 */
export const getSafeEmoji = (emoji: string, fallback: string = '•'): string => {
  if (!emoji) return fallback;
  
  // Check if emoji is displayable
  try {
    const codePoint = emoji.codePointAt(0);
    if (codePoint === undefined) return fallback;
    return emoji;
  } catch {
    return fallback;
  }
};
