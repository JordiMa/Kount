import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { spacing, borderRadius } from '../lib/theme';
import { useColors } from '../lib/useTheme';

const slides = [
  {
    title: 'Bienvenue à Kount',
    description: 'Partagez les dépenses facilement avec vos amis et famille',
    icon: 'cash-multiple',
  },
  {
    title: 'Créez des groupes',
    description: 'Organisez vos dépenses par événement ou voyage',
    icon: 'account-multiple',
  },
  {
    title: 'Suivez tout',
    description: 'Enregistrez chaque dépense et le système calcule automatiquement qui doit rembourser qui',
    icon: 'note-outline',
  },
  {
    title: 'C\'est prêt!',
    description: 'Vous êtes prêt à commencer à partager vos dépenses',
    icon: 'check-circle',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const colors = useColors();
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide === slides.length - 1) {
      router.replace('/(tabs)');
    } else {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  const slide = slides[currentSlide];

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.lg },
    icon: { marginBottom: spacing.lg },
    title: { color: colors.textPrimary, fontSize: 28, fontWeight: '700', marginBottom: spacing.sm, textAlign: 'center' },
    description: { color: colors.textSecondary, fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: spacing.xl },
    dots: { flexDirection: 'row', justifyContent: 'center', marginBottom: spacing.xl, gap: spacing.sm },
    dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textSecondary },
    dotActive: { backgroundColor: colors.primary, width: 24 },
    footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
    button: { paddingVertical: spacing.md, borderRadius: borderRadius.lg, alignItems: 'center' },
    buttonPrimary: { backgroundColor: colors.primary },
    buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
    buttonText: { fontSize: 16, fontWeight: '600' },
    buttonTextPrimary: { color: '#fff' },
    buttonTextSecondary: { color: colors.textPrimary },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <MaterialCommunityIcons 
          name={slide.icon as any}
          size={80}
          color={colors.primary}
          style={styles.icon}
        />
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>
        
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === currentSlide && styles.dotActive]}
            />
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, styles.buttonPrimary]}
          onPress={handleNext}
        >
          <Text style={[styles.buttonText, styles.buttonTextPrimary]}>
            {currentSlide === slides.length - 1 ? 'Commencer' : 'Suivant'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={handleSkip}
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
            Passer
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
