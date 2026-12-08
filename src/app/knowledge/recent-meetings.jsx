import RecentMeetingsScreen from '@/components/knowledge/recent-meetings/recent-meetings.jsx';
import { useRouter } from 'expo-router';

export default function RecentMeetingsRoute() {
  const router = useRouter();
  return (
    <RecentMeetingsScreen
      onBack={() => router.back()}
      onSelectSection={(section) => router.replace(`/knowledge/${section}`)}
      onNavigate={(path) => router.push(path)}
    />
  );
}
