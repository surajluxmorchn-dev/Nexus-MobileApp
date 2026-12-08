import NexusLogo from '@/components/nexus-logo';
import { getRegisteredEmail, sendPasswordResetOtp, verifyPasswordResetOtp } from '@/services/auth';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useId, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';
import { styles } from './forgot-password.styles';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('error');

  useEffect(() => {
    if (email) return;
    getRegisteredEmail().then((savedEmail) => {
      if (savedEmail) setEmail(savedEmail);
    });
  }, [email]);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const timer = setTimeout(() => setCountdown((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const showError = (error) => {
    setMessageType('error');
    setMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
  };

  const handleSendOtp = async () => {
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      showError('Enter a valid email address.');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      await sendPasswordResetOtp(cleanEmail);
      setEmail(cleanEmail);
      setOtp('');
      setStep(2);
      setCountdown(25);
      setMessageType('success');
      setMessage(`A verification code has been sent to ${cleanEmail}. Check your email inbox.`);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || loading) return;
    setLoading(true);
    setMessage('');
    try {
      await sendPasswordResetOtp(email);
      setCountdown(25);
      setMessageType('success');
      setMessage(`A new verification code has been sent to ${email}.`);
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      showError('Enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      await verifyPasswordResetOtp(email, otp);
      setMessageType('success');
      setMessage('Your verification code was accepted.');
    } catch (error) {
      showError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = () => {
    setStep(1);
    setOtp('');
    setCountdown(0);
    setMessage('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <LinearGradient id={`forgotOrbit-${gradientId}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#A000FF" />
              <Stop offset="0.55" stopColor="#3D59FF" />
              <Stop offset="1" stopColor="#178BFF" />
            </LinearGradient>
            <LinearGradient id={`forgotGlow-${gradientId}`} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#163968" stopOpacity="0.65" />
              <Stop offset="1" stopColor="#171A2F" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d="M0 0H600V390C430 285 210 320 0 470Z" fill={`url(#forgotGlow-${gradientId})`} />
          <Ellipse cx="302" cy="510" rx="380" ry="95" fill="none" stroke={`url(#forgotOrbit-${gradientId})`} strokeWidth="7" transform="rotate(-17 302 510)" />
        </Svg>
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.brand}>
              <NexusLogo size={70} />
              <Text style={styles.wordmark}>NEXUS</Text>
            </View>

            <View style={styles.progress}>
              <Text style={styles.progressText}>
                {step === 1 ? 'STEP 1 OF 3: ENTER EMAIL' : 'STEP 2 OF 3: VERIFY OTP'}
              </Text>
            </View>

            <Text style={styles.title}>{step === 1 ? 'Forgot Password' : 'Verify OTP'}</Text>
            <Text style={styles.description}>
              {step === 1
                ? 'Enter your registered email to receive an OTP code'
                : `Enter the 6-digit OTP code sent to\n${email}`}
            </Text>

            {message ? (
              <View style={[styles.message, messageType === 'success' ? styles.successMessage : styles.errorMessage]}>
                <Text style={[styles.messageText, messageType === 'success' ? styles.successText : styles.errorText]}>
                  {message}
                </Text>
              </View>
            ) : null}

            {step === 1 ? (
              <View style={styles.form}>
                <Text style={styles.label}>Registered Email</Text>
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    setMessage('');
                  }}
                  placeholder="name@company.com"
                  placeholderTextColor="#73798D"
                  style={styles.emailInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                  accessibilityLabel="Registered email"
                />
                <Pressable
                  accessibilityRole="button"
                  disabled={loading}
                  onPress={handleSendOtp}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, loading && styles.disabled]}
                >
                  {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>Send OTP</Text>}
                </Pressable>
                <Pressable accessibilityRole="link" onPress={() => router.replace('/')} style={styles.returnLink}>
                  <Text style={styles.returnText}>Return to log in</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.form}>
                <Text style={styles.label}>Enter the Verification code (OTP)</Text>
                <TextInput
                  value={otp}
                  onChangeText={(value) => {
                    setOtp(value.replace(/\D/g, '').slice(0, 6));
                    setMessage('');
                  }}
                  placeholder="- - - - - -"
                  placeholderTextColor="#73798D"
                  style={styles.otpInput}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  maxLength={6}
                  accessibilityLabel="6-digit verification code"
                />
                <View style={styles.actionsRow}>
                  <Pressable accessibilityRole="button" onPress={handleChangeEmail}>
                    <Text style={styles.secondaryAction}>Change email</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={countdown > 0 || loading}
                    onPress={handleResendOtp}
                  >
                    <Text style={[styles.secondaryAction, (countdown > 0 || loading) && styles.actionDisabled]}>
                      {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                    </Text>
                  </Pressable>
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={loading}
                  onPress={handleVerifyOtp}
                  style={({ pressed }) => [styles.verifyButton, pressed && styles.pressed, loading && styles.disabled]}
                >
                  {loading ? (
                    <ActivityIndicator color="#555762" />
                  ) : (
                    <Text style={styles.verifyButtonText}>Verify OTP  →</Text>
                  )}
                </Pressable>
                <Text style={styles.countdownNote}>
                  {countdown > 0 ? `Resend OTP in ${countdown}s` : 'You can request a new code now'}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}