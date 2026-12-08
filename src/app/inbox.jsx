import InboxScreen from '@/components/Inbox/inbox';
import { clearAuthToken, getAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function InboxRoute() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    getAuthToken()
      .then((token) => {
        if (active && !token) router.replace('/');
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  const logout = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem('nexus.keepLoggedIn');
    router.replace('/');
  };

  if (checkingAuth) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#818CFF" />
      </View>
    );
  }

  return <InboxScreen onLogout={logout} />;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#171A2F' },
});
