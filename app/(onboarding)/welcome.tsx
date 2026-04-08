import React, { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Camera } from 'expo-camera';
import * as Notifications from 'expo-notifications';
import { Button } from '../../components/ui/Button';
import { Colors, FontSize, Spacing } from '../../lib/theme';

export default function OnboardingWelcomeScreen() {
  const router = useRouter();
  const [cameraGranted, setCameraGranted] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGetStarted() {
    setLoading(true);

    // Camera permission is required
    const { status: camStatus } = await Camera.requestCameraPermissionsAsync();
    if (camStatus !== 'granted') {
      setCameraGranted(false);
      setLoading(false);
      Alert.alert(
        'Camera Required',
        'RecipeSnap needs camera access to photograph dishes. Please enable it in Settings.',
        [{ text: 'OK' }]
      );
      return;
    }

    setCameraGranted(true);

    // Notification permission is optional — request but don't block on denial
    await Notifications.requestPermissionsAsync();

    setLoading(false);
    router.push('/(onboarding)/profile');
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Progress indicator */}
        <View style={styles.progress}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>

        <View style={styles.hero}>
          <Text style={styles.emoji}>📷</Text>
          <Text style={styles.title}>Welcome to RecipeSnap</Text>
          <Text style={styles.subtitle}>
            Photograph any dish at a restaurant and we'll tell you exactly how to make it at home —
            with all the ingredients ordered straight to your door.
          </Text>
        </View>

        <View style={styles.permissionInfo}>
          <Text style={styles.permissionTitle}>Before we start</Text>
          <View style={styles.permissionRow}>
            <Text style={styles.permissionIcon}>📷</Text>
            <View style={styles.permissionText}>
              <Text style={styles.permissionLabel}>Camera access</Text>
              <Text style={styles.permissionDesc}>Required to photograph dishes</Text>
            </View>
          </View>
          <View style={styles.permissionRow}>
            <Text style={styles.permissionIcon}>🔔</Text>
            <View style={styles.permissionText}>
              <Text style={styles.permissionLabel}>Notifications</Text>
              <Text style={styles.permissionDesc}>Optional — weekly recipe recap</Text>
            </View>
          </View>
        </View>

        {cameraGranted === false && (
          <Text style={styles.errorHint}>
            Camera access is required. Please enable it in Settings → Privacy → Camera.
          </Text>
        )}
      </View>

      <View style={styles.footer}>
        <Button label="Get Started" loading={loading} onPress={handleGetStarted} />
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
  hero: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  emoji: {
    fontSize: 56,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  permissionInfo: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  permissionTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  permissionIcon: {
    fontSize: 24,
  },
  permissionText: {
    flex: 1,
  },
  permissionLabel: {
    fontSize: FontSize.md,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  permissionDesc: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  errorHint: {
    fontSize: FontSize.sm,
    color: Colors.error,
    textAlign: 'center',
  },
  footer: {
    paddingBottom: Spacing.lg,
  },
});
