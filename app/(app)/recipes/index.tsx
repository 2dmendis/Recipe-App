import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Spacing } from '../../../lib/theme';

// Placeholder — replaced in Sprint 3 with recipe list + collections.

export default function RecipesPlaceholder() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.emoji}>📖</Text>
        <Text style={styles.title}>Your Recipes</Text>
        <Text style={styles.subtitle}>Recipe library coming in Sprint 3</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  emoji: {
    fontSize: 56,
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
});
