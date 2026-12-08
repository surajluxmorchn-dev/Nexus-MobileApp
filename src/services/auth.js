import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

const REGISTERED_EMAIL_KEY = 'nexus.registeredEmail';
const AUTH_TOKEN_KEY = 'nexus.authToken';
const DEMO_ACCOUNT = {
  fullName: 'Jagadeep',
  email: 'jagadeep27@gmail.com',
  password: 'Jagadeep123@@@',
  token: 'nexus-local-demo-token',
};

let sessionToken = null;

async function request(path, body) {
  if (!API_URL) {
    throw new Error('Backend API is not configured. Set EXPO_PUBLIC_API_URL to enable authentication requests.');
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || data?.error || 'The request could not be completed. Please try again.');
  }

  return data;
}

export async function registerAccount(details) {
  if (!API_URL) {
    if (
      details.email.trim().toLowerCase() !== DEMO_ACCOUNT.email ||
      details.password !== DEMO_ACCOUNT.password
    ) {
      throw new Error('Local demo mode only supports the seeded demo account.');
    }
    return { user: { fullName: details.fullName, email: DEMO_ACCOUNT.email } };
  }

  return request('/auth/register', details);
}

export async function loginAccount(credentials, keepLoggedIn = false) {
  let data;
  if (!API_URL) {
    if (
      credentials.email.trim().toLowerCase() !== DEMO_ACCOUNT.email ||
      credentials.password !== DEMO_ACCOUNT.password
    ) {
      throw new Error('Invalid demo email or password.');
    }
    data = { token: DEMO_ACCOUNT.token };
  } else {
    data = await request('/auth/login', credentials);
  }

  const token = data?.token || data?.accessToken || data?.data?.token;

  if (!token) {
    throw new Error('Login succeeded but the server did not return an authentication token.');
  }

  sessionToken = token;
  if (keepLoggedIn) {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  }
  return data;
}

export async function sendPasswordResetOtp(email) {
  return request('/auth/forgot-password', { email });
}

export async function verifyPasswordResetOtp(email, otp) {
  return request('/auth/verify-otp', { email, otp });
}

export async function saveRegisteredEmail(email) {
  await AsyncStorage.setItem(REGISTERED_EMAIL_KEY, email);
}

export async function getRegisteredEmail() {
  return AsyncStorage.getItem(REGISTERED_EMAIL_KEY);
}

export async function getAuthToken() {
  if (sessionToken) return sessionToken;
  return AsyncStorage.getItem(AUTH_TOKEN_KEY);
}

export async function clearAuthToken() {
  sessionToken = null;
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}
