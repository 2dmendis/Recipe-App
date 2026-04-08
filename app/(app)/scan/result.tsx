import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ConfidenceBadge from '../../../components/scan/ConfidenceBadge';
import RecipePreviewCard from '../../../components/scan/RecipePreviewCard';
import { RecipeCandidate } from '../../../lib/types';
import { Colors, FontSize, Radius, Spacing } from '../../../lib/theme';

export default function AIResultScreen() {
  const router = useRouter();
  const { result, error, photo } = useLocalSearchParams<{
    result?: string;
    error?: string;
    photo?: string;
  }>();

  if (error === 'true') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorSubtitle}>
            We couldn't identify your dish. Check your connection and try again.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.replace('/(app)/scan')}
          >
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const recipe: RecipeCandidate = JSON.parse(result!);

  function handleLooksRight() {
    // Sprint 3 will wire this to RecipeForkScreen
    router.push({
      pathname: '/(app)/scan/fork',
      params: { result: JSON.stringify(recipe) },
    } as any);
  }

  function handleNotRight() {
    router.push({
      pathname: '/(app)/scan/clarify',
      params: { photo: recipe.photo_base64, round: '1' },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Photo thumbnail */}
        {recipe.photo_base64 ? (
          <Image
            source={{ uri: `data:image/jpeg;base64,${recipe.photo_base64}` }}
            style={styles.photo}
          />
        ) : null}

        {/* Dish name */}
        <Text style={styles.dishName}>{recipe.dish_name}</Text>

        {/* Tags row */}
        <View style={styles.tagsRow}>
          <View style={styles.cuisineChip}>
            <Text style={styles.cuisineText}>{recipe.cuisine_type}</Text>
          </View>
          <ConfidenceBadge confidence={recipe.confidence} />
        </View>

        {/* Recipe preview */}
        <View style={styles.previewWrap}>
          <RecipePreviewCard recipe={recipe} />
        </View>

        {/* Actions */}
        <TouchableOpacity style={styles.primaryButton} onPress={handleLooksRight}>
          <Text style={styles.primaryButtonText}>Looks right ✓</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleNotRight} style={styles.secondaryLink}>
          <Text style={styles.secondaryLinkText}>Not quite right</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.lg,
    gap: Spacing.md,
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  dishName: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  cuisineChip: {
    backgroundColor: Colors.primary + '22',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  cuisineText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.primary,
  },
  previewWrap: {
    width: '100%',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  secondaryLink: {
    paddingVertical: Spacing.sm,
  },
  secondaryLinkText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textDecorationLine: 'underline',
  },
  errorContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  errorIcon: {
    fontSize: 56,
  },
  errorTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
