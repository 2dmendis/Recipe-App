import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { identifyDish } from '../../../lib/api';
import { Colors, FontSize, Radius, Spacing } from '../../../lib/theme';

export default function IdentifyingScreen() {
  const router = useRouter();
  const { photo, dish_name, cuisine, ingredients: ingredientClue } = useLocalSearchParams<{
    photo: string;
    dish_name?: string;
    cuisine?: string;
    ingredients?: string;
  }>();

  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  useEffect(() => {
    async function run() {
      try {
        const clues =
          dish_name || cuisine || ingredientClue
            ? { dish_name, cuisine, ingredients: ingredientClue }
            : undefined;

        const result = await identifyDish(photo, clues);
        router.replace({
          pathname: '/(app)/scan/result',
          params: { result: JSON.stringify(result) },
        });
      } catch {
        router.replace({
          pathname: '/(app)/scan/result',
          params: { error: 'true', photo },
        });
      }
    }
    run();
  }, []);

  return (
    <View style={styles.container}>
      {photo ? (
        <Image
          source={{ uri: `data:image/jpeg;base64,${photo}` }}
          style={StyleSheet.absoluteFill}
          blurRadius={8}
        />
      ) : null}
      <View style={styles.overlay} />

      <SafeAreaView style={styles.content}>
        <Animated.View style={[styles.iconWrap, { transform: [{ scale: pulseAnim }] }]}>
          <Text style={styles.icon}>🍽️</Text>
        </Animated.View>
        <Text style={styles.title}>Identifying your dish…</Text>
        <Text style={styles.subtitle}>Powered by GPT-4o Vision</Text>

        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  iconWrap: {
    marginBottom: Spacing.sm,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  cancelButton: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  cancelText: {
    color: Colors.white,
    fontSize: FontSize.sm,
  },
});
