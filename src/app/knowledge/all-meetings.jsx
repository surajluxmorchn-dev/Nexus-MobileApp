import AllMeetingsScreen from '@/components/knowledge/all-meetings/all-meetings.jsx';
import { useRouter } from 'expo-router';

export default function AllMeetingsRoute() {
  const router = useRouter();
  return (
    <AllMeetingsScreen
      onBack={() => router.back()}
      onSelectSection={(section) => router.replace(`/knowledge/${section}`)}
      onNavigate={(path) => router.push(path)}
    />
  );
}
