import MeetingsScreen from '../meetings-screen';
import { allMeetings } from './all-meetings.js';

export default function AllMeetingsScreen({ onBack, onSelectSection, onNavigate }) {
  return <MeetingsScreen section="all-meetings" meetings={allMeetings} onBack={onBack} onSelectSection={onSelectSection} onNavigate={onNavigate} />;
}
