import React from 'react';
import {
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
// Apple and Google auth imports kept — will be enabled pre-launch once developer accounts are set up
// import * as AppleAuthentication from 'expo-apple-authentication';
// import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useRouter } from 'expo-router';
import { Button } from '../../components/ui/Button';
import { Colors, FontSize, Spacing } from '../../lib/theme';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* Replace with actual logo asset in Sprint 6 polish */}
        <View style={styles.logoPlaceholder} />
        <Text style={styles.appName}>RecipeSnap</Text>
        <Text style={styles.tagline}>
          Photograph a dish.{'\n'}Cook it at home.
        </Text>
      </View>

      <View style={styles.buttons}>
        {/* Apple Sign In — coming before launch once Apple Developer account is configured */}
        {Platform.OS === 'ios' && (
          <View style={styles.comingSoonWrapper} pointerEvents="none">
            <View style={styles.appleButtonPlaceholder}>
              <Text style={styles.appleButtonText}> Sign in with Apple</Text>
            </View>
            <Text style={styles.comingSoonLabel}>Coming soon</Text>
          </View>
        )}

        {/* Google Sign In — coming before launch once Google Cloud credentials are configured */}
        <View style={styles.comingSoonWrapper}>
          <Button
            label="Sign in with Google"
            variant="secondary"
            disabled
            onPress={() => {}}
          />
          <Text style={styles.comingSoonLabel}>Coming soon</Text>
        </View>

        <Button
          label="Continue with Phone"
          variant="ghost"
          onPress={() => router.push('/(auth)/phone-otp')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
    paddingBottom: Spacing.xxl,
  },
  header: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    marginBottom: Spacing.sm,
  },
  appName: {
    fontSize: FontSize.hero,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  tagline: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
  },
  buttons: {
    gap: Spacing.sm,
  },
  comingSoonWrapper: {
    opacity: 0.45,
    gap: 4,
  },
  appleButtonPlaceholder: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appleButtonText: {
    color: '#fff',
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  comingSoonLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
