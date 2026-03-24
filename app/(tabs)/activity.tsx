import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useStore } from '../../lib/store';
import { Card } from '../../components/ui';
import { useColors } from '../../lib/useTheme';
import { spacing } from '../../lib/theme';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ActivityScreen() {
  const colors = useColors();
  const activities = useStore(state => state.activities);

  const getActivityIcon = (type: string): { icon: string; color: string } => {
    switch (type) {
      case 'expense_added': 
        return { icon: 'plus-circle', color: colors.primary };
      case 'member_joined': 
        return { icon: 'account-plus', color: colors.success };
      case 'group_created': 
        return { icon: 'folder-plus', color: colors.primary };
      case 'settlement': 
        return { icon: 'check-circle', color: colors.success };
      default: 
        return { icon: 'information-outline', color: colors.textSecondary };
    }
  };

  const groupActivitiesByDate = activities.reduce((groups, activity) => {
    const dateKey = format(new Date(activity.timestamp), 'yyyy-MM-dd');
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(activity);
    return groups;
  }, {} as Record<string, typeof activities>);

  const sortedDates = Object.keys(groupActivitiesByDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scrollView: { flex: 1, paddingHorizontal: spacing.md },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 100, paddingHorizontal: spacing.xl },
    emptyTitle: { color: colors.textPrimary, fontSize: 20, fontWeight: '700', marginBottom: spacing.sm },
    emptySubtitle: { color: colors.textSecondary, fontSize: 14, textAlign: 'center' },
    dateGroup: { marginTop: spacing.md },
    dateHeader: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.sm, textTransform: 'capitalize' },
    activityCard: { marginBottom: spacing.sm, padding: spacing.sm },
    activityContent: { flexDirection: 'row', alignItems: 'center' },
    activityInfo: { flex: 1, marginLeft: spacing.sm },
    activityGroup: { color: colors.textPrimary, fontSize: 14, fontWeight: '600' },
    activityDesc: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
    activityTime: { color: colors.textSecondary, fontSize: 12 },
    bottomPadding: { height: 40 },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activities.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons 
              name="clipboard-list" 
              size={64} 
              color={colors.textSecondary}
              style={{ marginBottom: spacing.md }}
            />
            <Text style={styles.emptyTitle}>Aucune activité</Text>
            <Text style={styles.emptySubtitle}>Vos activités apparaîtront ici</Text>
          </View>
        ) : (
          sortedDates.map(date => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{format(new Date(date), 'EEEE d MMMM', { locale: fr })}</Text>
              {groupActivitiesByDate[date].map(activity => {
                const { icon, color } = getActivityIcon(activity.type);
                return (
                  <Card key={activity.id} style={styles.activityCard}>
                    <View style={styles.activityContent}>
                      <MaterialCommunityIcons name={icon as any} size={24} color={color} />
                      <View style={styles.activityInfo}>
                        <Text style={styles.activityGroup}>{activity.groupName}</Text>
                        <Text style={styles.activityDesc}>{activity.description}</Text>
                      </View>
                      <Text style={styles.activityTime}>{format(new Date(activity.timestamp), 'HH:mm')}</Text>
                    </View>
                  </Card>
                );
              })}
            </View>
          ))
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}
