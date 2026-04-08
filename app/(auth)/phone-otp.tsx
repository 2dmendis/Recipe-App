import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/TextInput';
import { Colors, FontSize, Spacing } from '../../lib/theme';

type Step = 'phone' | 'otp';

export default function PhoneOTPScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function startCountdown() {
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }

  async function handleSendCode() {
    const normalized = phone.replace(/\s+/g, '');
    if (!normalized.startsWith('+')) {
      Alert.alert('Invalid number', 'Please include your country code, e.g. +1 555 555 5555');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: normalized });
    setLoading(false);

    if (error) {
      console.log('error', error.message);
      Alert.alert('Error', error.message);
      return;
    }

    setStep('otp');
    startCountdown();
  }

  async function handleVerifyOTP() {
    if (otp.length !== 6) {
      Alert.alert('Invalid code', 'Please enter the 6-digit code.');
      return;
    }

    setLoading(true);
    const normalized = phone.replace(/\s+/g, '');
    const { error } = await supabase.auth.verifyOtp({
      phone: normalized,
      token: otp,
      type: 'sms',
    });
    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }
    // Root layout handles routing after session is set
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        {step === 'phone' ? (
          <View style={styles.content}>
            <Text style={styles.title}>What's your number?</Text>
            <Text style={styles.subtitle}>
              We'll send a verification code to confirm it's you.
            </Text>

            <TextInput
              label="Phone number"
              value={phone}
              onChangeText={setPhone}
              placeholder="+1 555 555 5555"
              keyboardType="phone-pad"
              autoFocus
              textContentType="telephoneNumber"
            />

            <Button
              label="Send Code"
              loading={loading}
              disabled={phone.length < 8}
              onPress={handleSendCode}
            />
          </View>
        ) : (
          <View style={styles.content}>
            <Text style={styles.title}>Enter the code</Text>
            <Text style={styles.subtitle}>
              We sent a 6-digit code to {phone}
            </Text>

            <TextInput
              label="Verification code"
              value={otp}
              onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              keyboardType="number-pad"
              autoFocus
              maxLength={6}
              textContentType="oneTimeCode"
            />

            <Button
              label="Verify"
              loading={loading}
              disabled={otp.length !== 6}
              onPress={handleVerifyOTP}
            />

            <TouchableOpacity
              disabled={countdown > 0}
              onPress={handleSendCode}
              style={styles.resendRow}
            >
              <Text style={[styles.resendText, countdown > 0 && styles.resendDisabled]}>
                {countdown > 0 ? `Resend code in ${countdown}s` : 'Resend code'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  backButton: {
    paddingVertical: Spacing.md,
  },
  backText: {
    fontSize: FontSize.md,
    color: Colors.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  resendRow: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  resendText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: '500',
  },
  resendDisabled: {
    color: Colors.textDisabled,
  },
});
