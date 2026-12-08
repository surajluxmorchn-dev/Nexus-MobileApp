import MeetingsScreen from '../meetings-screen';
import { upcomingMeetings } from './upcoming-meetings.js';

export default function UpcomingMeetingsScreen({ onBack, onSelectSection, onNavigate }) {
  return <MeetingsScreen section="upcoming-meetings" meetings={upcomingMeetings} onBack={onBack} onSelectSection={onSelectSection} onNavigate={onNavigate} />;
}
