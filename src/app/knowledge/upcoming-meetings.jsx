import UpcomingMeetingsScreen from '@/components/knowledge/upcoming-meetings/upcoming-meetings.jsx';
import { useRouter } from 'expo-router';

export default function UpcomingMeetingsRoute() {
  const router = useRouter();
  return (
    <UpcomingMeetingsScreen
      onBack={() => router.back()}
      onSelectSection={(section) => router.replace(`/knowledge/${section}`)}
      onNavigate={(path) => router.push(path)}
    />
  );
}
