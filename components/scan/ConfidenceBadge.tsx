import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, FontSize, Radius, Spacing } from '../../lib/theme';

type Props = {
  confidence: number;
};

function getLabel(confidence: number): string {
  if (confidence > 0.8) return 'High';
  if (confidence >= 0.5) return 'Medium';
  return 'Low';
}

function getColor(confidence: number): string {
  if (confidence > 0.8) return Colors.confidenceHigh;
  if (confidence >= 0.5) return Colors.confidenceMedium;
  return Colors.confidenceLow;
}

export default function ConfidenceBadge({ confidence }: Props) {
  const color = getColor(confidence);
  const label = getLabel(confidence);

  return (
    <View style={[styles.badge, { backgroundColor: color + '22', borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{label} confidence</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  text: {
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
