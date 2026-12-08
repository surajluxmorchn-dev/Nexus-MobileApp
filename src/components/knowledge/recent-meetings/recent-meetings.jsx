import MeetingsScreen from '../meetings-screen';
import { recentMeetings } from './recent-meetings.js';

export default function RecentMeetingsScreen({ onBack, onSelectSection, onNavigate }) {
  return <MeetingsScreen section="recent-meetings" meetings={recentMeetings} onBack={onBack} onSelectSection={onSelectSection} onNavigate={onNavigate} />;
}
