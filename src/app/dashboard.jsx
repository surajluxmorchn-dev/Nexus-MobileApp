import HomePage from '@/components/home/home';
import { clearAuthToken, getAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

export default function DashboardScreen() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  const navigate = (destination) => {
    if (destination === 'tracker/reporting') {
      router.push('/tracker/reporting');
    } else if (destination === 'tracker/resourcing') {
      router.push('/tracker/resourcing');
    } else if (destination === 'goals/my-goals' || destination === 'goals/team-goals' || destination === 'goals/strategy-map') {
      router.push(`/${destination}`);
      return true;
    } else if (destination === 'knowledge') {
      router.push('/knowledge/all-meetings');
      return true;
    } else if (destination.startsWith('knowledge/')) {
      router.push(`/${destination}`);
      return true;
    } else if (destination === 'people' || destination.startsWith('people?tab=')) {
      router.push(`/${destination}`);
      return true;
    } else if (destination === 'profile') {
      router.push('/profile');
      return true;
    } else if (destination === 'setting') {
      router.push('/general-settings');
      return true;
    } else if (destination === 'work/tasks') {
      router.push('/work/my-task');
      return true;
    } else if (destination === 'work/home') {
      return true;
    }
    return false;
  };

  const logout = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem("nexus.keepLoggedIn");
    router.replace("/");
  };

  useEffect(() => {
    let active = true;
    getAuthToken()
      .then((token) => {
        if (active && !token) router.replace("/");
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <View style={styles.safeArea}>
      {checkingAuth ? (
        <View style={styles.loading}>
          <ActivityIndicator color="#818CFF" />
        </View>
      ) : (
        <HomePage
          onLogout={logout}
          onNavigate={navigate}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#171A2F" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
});
