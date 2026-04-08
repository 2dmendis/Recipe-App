import { ActivityIndicator, View } from 'react-native';
import { Colors } from '../lib/theme';

// Root index — only visible for the brief moment before the auth gate
// in _layout.tsx fires its redirect. Renders a centered spinner.
export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}
