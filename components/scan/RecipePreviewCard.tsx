import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '../../lib/theme';
import { RecipeCandidate } from '../../lib/types';

type Props = {
  recipe: RecipeCandidate;
};

export default function RecipePreviewCard({ recipe }: Props) {
  const [expanded, setExpanded] = useState(false);
  const previewIngredients = recipe.ingredients.slice(0, 3);
  const remaining = recipe.ingredients.length - 3;

  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={() => setExpanded((v) => !v)} style={styles.header}>
        <Text style={styles.title}>Recipe Preview</Text>
        <Text style={styles.chevron}>{expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.body}>
          <Text style={styles.sectionLabel}>Ingredients</Text>
          {previewIngredients.map((ing, i) => (
            <Text key={i} style={styles.ingredient}>
              • {ing.quantity} {ing.unit} {ing.name}
            </Text>
          ))}
          {remaining > 0 && (
            <Text style={styles.more}>+{remaining} more ingredients</Text>
          )}
        </View>
      )}

      {!expanded && (
        <Text style={styles.hint}>Tap to preview ingredients</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  chevron: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  body: {
    marginTop: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  ingredient: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  more: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    fontStyle: 'italic',
  },
  hint: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
});
