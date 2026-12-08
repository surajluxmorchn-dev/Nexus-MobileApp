import { allMeetings } from '../all-meetings/all-meetings.js';

export const recentMeetings = allMeetings.filter((meeting) => meeting.kind === 'recent');
