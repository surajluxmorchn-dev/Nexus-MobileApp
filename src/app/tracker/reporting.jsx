import ReportingScreen from '@/components/tracker/reporting/reporting';
import { clearAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

export default function TrackerReportingRoute() {
  const router = useRouter();

  const logout = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem('nexus.keepLoggedIn');
    router.replace('/');
  };

  const navigate = (destination) => {
    if (destination === 'tracker/reporting') return;
    if (destination === 'tracker/resourcing') {
      router.push('/tracker/resourcing');
      return;
    }
    if (destination === 'work/home') router.replace('/dashboard');
  };

  return (
    <ReportingScreen
      onLogout={logout}
      onNavigate={navigate}
    />
  );
}
