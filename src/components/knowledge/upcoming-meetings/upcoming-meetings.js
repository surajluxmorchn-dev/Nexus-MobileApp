import { allMeetings } from '../all-meetings/all-meetings.js';

export const upcomingMeetings = allMeetings.filter((meeting) => meeting.kind === 'upcoming');
