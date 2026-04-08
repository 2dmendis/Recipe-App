import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useSession, useUser } from '../lib/auth';

// Root layout — handles the top-level auth gate and routing.
//
// Routing logic:
//   No session            → (auth) group
//   Session + no profile  → (onboarding) group  (new user, first login)
//   Session + profile     → (app) group          (main app)

export default function RootLayout() {
  const { session, loading: sessionLoading } = useSession();
  const { user, loading: userLoading } = useUser();
  const segments = useSegments();
  const router = useRouter();

  const loading = sessionLoading || (!!session && userLoading);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';

    if (!session) {
      // No session — send to login
      if (!inAuthGroup) router.replace('/(auth)/login');
    } else if (!user) {
      // Logged in but no profile row — new user, send to onboarding
      if (!inOnboardingGroup) router.replace('/(onboarding)/welcome');
    } else {
      // Fully set up — send to main app
      if (inAuthGroup || inOnboardingGroup) {
        router.replace('/(app)/scan');
      }
    }
  }, [session, user, loading]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(app)" />
    </Stack>
  );
}
