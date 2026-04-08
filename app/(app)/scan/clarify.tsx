import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Radius, Spacing } from '../../../lib/theme';

const CUISINE_CHIPS = ['Italian', 'Asian', 'Mexican', 'American', 'Middle Eastern', 'Other'];

type Params = {
  photo: string;
  round: string;
  dish_name?: string;
  cuisine?: string;
};

export default function ClarifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const round = parseInt(params.round ?? '1', 10);

  const [textValue, setTextValue] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string | null>(null);

  // Manual entry state (shown after all 3 rounds fail)
  const [manualDish, setManualDish] = useState('');
  const [manualCuisine, setManualCuisine] = useState('');
  const [manualIngredients, setManualIngredients] = useState('');

  const isManual = round > 3;

  function navigateToIdentifying(clues: { dish_name?: string; cuisine?: string; ingredients?: string }) {
    router.push({
      pathname: '/(app)/scan/identifying',
      params: {
        photo: params.photo,
        dish_name: clues.dish_name ?? params.dish_name ?? '',
        cuisine: clues.cuisine ?? params.cuisine ?? '',
        ingredients: clues.ingredients ?? '',
      },
    });
  }

  function handleRound1Submit() {
    if (!textValue.trim()) return;
    navigateToIdentifying({ dish_name: textValue.trim() });
  }

  function handleRound2Submit() {
    const choice = selectedCuisine ?? textValue.trim();
    if (!choice) return;
    navigateToIdentifying({ dish_name: params.dish_name, cuisine: choice });
  }

  function handleRound3Submit() {
    if (!textValue.trim()) return;
    navigateToIdentifying({
      dish_name: params.dish_name,
      cuisine: params.cuisine,
      ingredients: textValue.trim(),
    });
  }

  function handleManualSubmit() {
    if (!manualDish.trim()) return;
    const recipe = {
      dish_name: manualDish.trim(),
      cuisine_type: manualCuisine.trim() || 'Unknown',
      confidence: 0,
      ingredients: manualIngredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, quantity: 0, unit: '' })),
      steps: [],
      photo_base64: params.photo,
    };
    router.replace({
      pathname: '/(app)/scan/result',
      params: { result: JSON.stringify(recipe) },
    });
  }

  if (isManual) {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scroll}>
            <Text style={styles.title}>Enter dish details manually</Text>
            <Text style={styles.subtitle}>
              We're having trouble with this one. Fill in what you know.
            </Text>

            <Text style={styles.label}>Dish name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Pad Thai"
              placeholderTextColor={Colors.textDisabled}
              value={manualDish}
              onChangeText={setManualDish}
            />

            <Text style={styles.label}>Cuisine (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Thai"
              placeholderTextColor={Colors.textDisabled}
              value={manualCuisine}
              onChangeText={setManualCuisine}
            />

            <Text style={styles.label}>Ingredients (optional, comma-separated)</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              placeholder="e.g. rice noodles, shrimp, peanuts"
              placeholderTextColor={Colors.textDisabled}
              value={manualIngredients}
              onChangeText={setManualIngredients}
              multiline
            />

            <TouchableOpacity
              style={[styles.primaryButton, !manualDish.trim() && styles.buttonDisabled]}
              onPress={handleManualSubmit}
              disabled={!manualDish.trim()}
            >
              <Text style={styles.primaryButtonText}>Save Recipe</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.replace('/(app)/scan')}
              style={styles.secondaryLink}
            >
              <Text style={styles.secondaryLinkText}>Retake photo instead</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.roundLabel}>Round {round} of 3</Text>

          {round === 1 && (
            <>
              <Text style={styles.title}>What's the name of the dish?</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Butter Chicken"
                placeholderTextColor={Colors.textDisabled}
                value={textValue}
                onChangeText={setTextValue}
                autoFocus
              />
              <TouchableOpacity
                style={[styles.primaryButton, !textValue.trim() && styles.buttonDisabled]}
                onPress={handleRound1Submit}
                disabled={!textValue.trim()}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </>
          )}

          {round === 2 && (
            <>
              <Text style={styles.title}>What type of cuisine is it?</Text>
              <View style={styles.chipsWrap}>
                {CUISINE_CHIPS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.chip, selectedCuisine === c && styles.chipSelected]}
                    onPress={() => {
                      setSelectedCuisine(c);
                      setTextValue('');
                    }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCuisine === c && styles.chipTextSelected,
                      ]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.orLabel}>— or type it —</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Indian"
                placeholderTextColor={Colors.textDisabled}
                value={textValue}
                onChangeText={(t) => {
                  setTextValue(t);
                  if (t) setSelectedCuisine(null);
                }}
              />
              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  !(selectedCuisine || textValue.trim()) && styles.buttonDisabled,
                ]}
                onPress={handleRound2Submit}
                disabled={!(selectedCuisine || textValue.trim())}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </>
          )}

          {round === 3 && (
            <>
              <Text style={styles.title}>What ingredients can you see?</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="e.g. rice, shrimp, coconut milk"
                placeholderTextColor={Colors.textDisabled}
                value={textValue}
                onChangeText={setTextValue}
                multiline
                autoFocus
              />
              <TouchableOpacity
                style={[styles.primaryButton, !textValue.trim() && styles.buttonDisabled]}
                onPress={handleRound3Submit}
                disabled={!textValue.trim()}
              >
                <Text style={styles.primaryButtonText}>Try again</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: '/(app)/scan/clarify',
                params: {
                  photo: params.photo,
                  round: String(round + 1),
                  dish_name: params.dish_name ?? '',
                  cuisine: params.cuisine ?? '',
                },
              })
            }
            style={styles.secondaryLink}
          >
            <Text style={styles.secondaryLinkText}>Still not right</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  },
  roundLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '22',
  },
  chipText: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
  },
  chipTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  orLabel: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  primaryButtonText: {
    color: Colors.white,
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  secondaryLink: {
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  secondaryLinkText: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    textDecorationLine: 'underline',
  },
});
