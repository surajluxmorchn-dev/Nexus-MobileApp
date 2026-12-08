import Resourcing from '@/components/tracker/resourcing/resourcing.jsx';
import { clearAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

export default function TrackerResourcingRoute() {
  const router = useRouter();

  const logout = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem('nexus.keepLoggedIn');
    router.replace('/');
  };

  const navigate = (destination) => {
    if (destination === 'tracker/resourcing') return;
    if (destination === 'work/home') {
      router.replace('/dashboard');
      return;
    }
    router.push(`/${destination}`);
  };

  return <Resourcing onLogout={logout} onNavigate={navigate} />;
}
