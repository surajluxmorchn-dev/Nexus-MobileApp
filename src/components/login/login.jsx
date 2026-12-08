import { getAuthToken, getRegisteredEmail, loginAccount } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { styles } from './login.styles';

export default function LoginPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const restoreLogin = async () => {
      const registeredEmail = typeof params.email === 'string' ? params.email : await getRegisteredEmail();
      if (registeredEmail) setEmail(registeredEmail);

      const keepLoggedInValue = await AsyncStorage.getItem('nexus.keepLoggedIn');
      if (keepLoggedInValue === 'true') setKeepLoggedIn(true);

      const token = await getAuthToken();
      if (token) router.replace('/dashboard');
    };
    restoreLogin();
  }, [params.email, router]);

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      Alert.alert('Missing information', 'Enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await loginAccount({ email: cleanEmail, password }, keepLoggedIn);
      await AsyncStorage.setItem('nexus.keepLoggedIn', keepLoggedIn ? 'true' : 'false');
      await AsyncStorage.setItem('nexus.registeredEmail', cleanEmail);
      router.replace('/dashboard');
    } catch (error) {
      Alert.alert('Login failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.title}>Login to your account</Text>
              <Text style={styles.subtitle}>Access your projects, sprints, and tasks</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Registered Email</Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@company.com"
                  placeholderTextColor="#A5AABD"
                  style={[styles.input, styles.focusedInput]}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="emailAddress"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Enter your password"
                    placeholderTextColor="#A5AABD"
                    style={styles.passwordInput}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    textContentType="password"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword((current) => !current)}
                    style={styles.eyeButton}
                  >
                    <SymbolView
                      name={{
                        ios: showPassword ? 'eye.slash' : 'eye',
                        android: 'visibility',
                        web: 'eye',
                      }}
                      size={22}
                      tintColor="#C0C7DC"
                    />
                  </Pressable>
                </View>
              </View>

              <View style={styles.optionsRow}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: keepLoggedIn }}
                  onPress={() => setKeepLoggedIn((current) => !current)}
                  style={styles.keepLoggedIn}
                >
                  <View style={[styles.checkbox, keepLoggedIn && styles.checkboxChecked]}>
                    {keepLoggedIn ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={styles.keepText}>Keep me logged in</Text>
                </Pressable>

                <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/forgot-password', params: { email } })}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </Pressable>
              </View>

              <Pressable
                disabled={loading}
                accessibilityRole="button"
                onPress={handleLogin}
                style={({ pressed }) => [styles.loginButton, pressed && styles.pressed]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.loginText}>Log in</Text>
                    <SymbolView
                      name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'login', web: 'login' }}
                      size={21}
                      tintColor="#FFFFFF"
                    />
                  </>
                )}
              </Pressable>

              <View style={styles.dividerRow}>
                <View style={styles.divider} />
                <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
                <View style={styles.divider} />
              </View>

              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.googleButton, pressed && styles.pressed]}
              >
                <Svg width={22} height={22} viewBox="0 0 48 48" style={styles.googleIcon} accessibilityLabel="Google">
                  <Path fill="#4285F4" d="M47.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h13.49c-.59 2.96-2.25 5.48-4.74 7.18v5.86h7.68c4.49-4.13 7.55-10.22 7.55-17.51Z" />
                  <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.68-5.86c-2.13 1.43-4.85 2.28-8.22 2.28-6.31 0-11.67-4.26-13.58-10.01H2.49v6.04C6.45 42.62 14.62 48 24 48Z" />
                  <Path fill="#FBBC05" d="M10.42 28.62A14.4 14.4 0 0 1 9.66 24c0-1.6.27-3.14.76-4.62v-6.04H2.49A24 24 0 0 0 0 24c0 3.87.93 7.54 2.49 10.66l7.93-6.04Z" />
                  <Path fill="#EA4335" d="M24 9.37c3.53 0 6.7 1.22 9.2 3.61l6.9-6.9C35.93 2.28 30.48 0 24 0 14.62 0 6.45 5.38 2.49 13.34l7.93 6.04C12.33 13.63 17.69 9.37 24 9.37Z" />
                </Svg>
                <Text style={styles.googleText}>Continue with Google</Text>
              </Pressable>

              <View style={styles.signupRow}>
                <Text style={styles.signupPrompt}>Don’t have an account? </Text>
                <Pressable accessibilityRole="link" onPress={() => router.push('/signup')}>
                  <Text style={styles.signupLink}>Sign up</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
