import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSession } from '../../lib/auth';
import { createUserProfile, uploadAvatar } from '../../lib/auth';
import { Button } from '../../components/ui/Button';
import { Colors, FontSize, Radius, Spacing } from '../../lib/theme';

export default function OnboardingPrefsScreen() {
  const router = useRouter();
  const { session } = useSession();
  const { displayName, avatarUri } = useLocalSearchParams<{
    displayName: string;
    avatarUri: string;
  }>();

  const [servings, setServings] = useState(2);
  const [saving, setSaving] = useState(false);

  async function handleDone() {
    if (!session?.user.id) return;

    setSaving(true);
    try {
      let finalAvatarUrl: string | undefined;

      if (avatarUri) {
        finalAvatarUrl = await uploadAvatar(session.user.id, avatarUri);
      }

      await createUserProfile({
        id: session.user.id,
        displayName: displayName ?? 'User',
        avatarUrl: finalAvatarUrl,
        defaultServings: servings,
      });

      router.replace('/(app)/scan');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Progress */}
        <View style={styles.progress}>
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>

        <Text style={styles.title}>A couple quick things</Text>
        <Text style={styles.subtitle}>You can always change these in Settings.</Text>

        {/* Serving size */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Default servings</Text>
          <Text style={styles.sectionDesc}>
            How many people do you usually cook for? Recipes and shopping carts will
            default to this amount.
          </Text>
          <View style={styles.stepper}>
            <TouchableOpacity
              style={[styles.stepBtn, servings <= 1 && styles.stepBtnDisabled]}
              onPress={() => setServings((s) => Math.max(1, s - 1))}
              disabled={servings <= 1}
            >
              <Text style={styles.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.stepValue}>{servings}</Text>
            <TouchableOpacity
              style={[styles.stepBtn, servings >= 8 && styles.stepBtnDisabled]}
              onPress={() => setServings((s) => Math.min(8, s + 1))}
              disabled={servings >= 8}
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Instacart — placeholder for Sprint 4 */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Grocery delivery</Text>
          <Text style={styles.sectionDesc}>
            Connect Instacart to order recipe ingredients straight to your door.
          </Text>
          <View style={styles.instacartPlaceholder}>
            <Text style={styles.instacartIcon}>🛒</Text>
            <View style={styles.instacartText}>
              <Text style={styles.instacartLabel}>Connect Instacart</Text>
              <Text style={styles.instacartBadge}>Coming soon</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Button label="Done" loading={saving} onPress={handleDone} />
        <TouchableOpacity onPress={handleDone} disabled={saving} style={styles.skipRow}>
          <Text style={styles.skipText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.primary,
    width: 24,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: -Spacing.sm,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  sectionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    borderColor: Colors.border,
    opacity: 0.5,
  },
  stepBtnText: {
    fontSize: FontSize.xl,
    color: Colors.primary,
    fontWeight: '500',
    lineHeight: 24,
  },
  stepValue: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
  instacartPlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: Spacing.xs,
  },
  instacartIcon: {
    fontSize: 28,
  },
  instacartText: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  instacartLabel: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  instacartBadge: {
    fontSize: FontSize.xs,
    color: Colors.textDisabled,
    backgroundColor: Colors.border,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  footer: {
    paddingBottom: Spacing.lg,
    gap: Spacing.xs,
  },
  skipRow: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  skipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
});
