import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './meetings-screen.styles';

const STORAGE_KEY = '@nexus/knowledge-meetings';

const sections = [
  { id: 'all-meetings', label: 'All Meetings' },
  { id: 'upcoming-meetings', label: 'Upcoming' },
  { id: 'recent-meetings', label: 'Recent Meetings' },
];

const summaryCards = [
  { value: '6', label: 'Total Session', icon: 'calendar', androidIcon: 'event', color: '#A96BFF' },
  { value: '3', label: 'Upcoming Session', icon: 'video', androidIcon: 'videocam', color: '#5CE084' },
  { value: '3', label: 'Recent Meeting', icon: 'checkmark.circle', androidIcon: 'check_circle', color: '#38B7FF' },
  { value: '18.5hrs', label: 'Recorded Notes/Video', icon: 'clock', androidIcon: 'schedule', color: '#E4C93D' },
];

export default function MeetingsScreen({ section, meetings, onBack, onSelectSection, onNavigate }) {
  const [searchText, setSearchText] = useState('');
  const [createdMeetings, setCreatedMeetings] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (!active) return;
      if (value) {
        try { setCreatedMeetings(JSON.parse(value)); } catch { setCreatedMeetings([]); }
      }
      setStorageReady(true);
    }).catch(() => { if (active) setStorageReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (storageReady) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(createdMeetings)).catch(() => {});
  }, [createdMeetings, storageReady]);
  const screenMeetings = useMemo(() => {
    const localForSection = createdMeetings.filter((meeting) => section === 'all-meetings' || meeting.kind === (section === 'recent-meetings' ? 'recent' : 'upcoming'));
    return [...localForSection, ...meetings];
  }, [createdMeetings, meetings, section]);
  const [scheduleVisible, setScheduleVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [classification, setClassification] = useState('Upcoming Meeting');
  const [platform, setPlatform] = useState('Google Meet');
  const [meetingDate, setMeetingDate] = useState(() => formatDate(getTodayDate()));
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = getTodayDate();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [startTime, setStartTime] = useState('10:00 AM');
  const [endTime, setEndTime] = useState('11:00 AM');
  const [meetingLink, setMeetingLink] = useState('');
  const [agenda, setAgenda] = useState('');
  const [openDropdown, setOpenDropdown] = useState(null);
  const [formError, setFormError] = useState('');
  const isUpcomingClassification = !classification.toLowerCase().includes('recent');
  const minimumMeetingDate = isUpcomingClassification ? getTodayDate() : null;
  const selectedMeetingDate = getDateFromInput(meetingDate);
  const meetingDateIsPast = Boolean(minimumMeetingDate && selectedMeetingDate && selectedMeetingDate < minimumMeetingDate);
  const isUpcomingDetail = selectedMeeting?.kind === 'upcoming';
  const isInPersonDetail = selectedMeeting?.platform === 'In Person';
  const meetingResourceLabel = isUpcomingDetail
    ? isInPersonDetail ? 'View Meeting Location' : 'Open Meeting Link'
    : 'View Recording';
  const meetingResourceAccessibilityLabel = isUpcomingDetail
    ? isInPersonDetail ? 'View meeting location' : 'Open meeting link'
    : 'View recording';
  const meetingResourceIcon = isUpcomingDetail
    ? isInPersonDetail
      ? { ios: 'mappin.and.ellipse', android: 'place', web: 'place' }
      : { ios: 'link', android: 'open_in_new', web: 'open_in_new' }
    : { ios: 'play.rectangle', android: 'play_circle', web: 'play_circle' };
  const activeSection = sections.some((item) => item.id === section) ? section : 'all-meetings';
  const allCount = 6 + createdMeetings.length;
  const upcomingCount = 3 + createdMeetings.filter((meeting) => meeting.kind === 'upcoming').length;
  const recentCount = 3 + createdMeetings.filter((meeting) => meeting.kind === 'recent').length;
  const normalizedSearch = searchText.trim().toLowerCase();
  const detailTakeaways = selectedMeeting?.takeaways?.length
    ? selectedMeeting.takeaways
    : ['Key takeaways will be recorded after the meeting.'];
  const detailActions = selectedMeeting?.actions?.length
    ? selectedMeeting.actions
    : ['No action items have been added yet.'];
  const detailActionCount = selectedMeeting?.actions?.length ?? (isUpcomingDetail ? 0 : 3);
  const filteredMeetings = useMemo(
    () => screenMeetings.filter((meeting) => (
      !normalizedSearch
      || meeting.title.toLowerCase().includes(normalizedSearch)
      || meeting.team.toLowerCase().includes(normalizedSearch)
      || meeting.agenda.toLowerCase().includes(normalizedSearch)
    )),
    [screenMeetings, normalizedSearch],
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.appBar}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>N</Text></View>
          <Text style={styles.brandName}>NEXUS</Text>
        </View>
        <View style={styles.appBarActions}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={20} tintColor="#F7F7F9" />
          <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={20} tintColor="#F7F7F9" />
          <Pressable accessibilityRole="button" accessibilityLabel="Open navigation menu" onPress={() => setMenuVisible(true)} hitSlop={8}>
            <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={21} tintColor="#F7F7F9" />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to dashboard"
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.buttonPressed]}
          >
            <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={20} tintColor="#F7F7F9" />
          </Pressable>
          <View style={styles.titleIcon}>
            <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={20} tintColor="#92A7FF" />
          </View>
          <View style={styles.titleCopy}>
            <Text style={styles.title}>Knowledge & Meetings</Text>
            <Text style={styles.subtitle}>Review upcoming session, join calls and browse past meeting notes and recordings.</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Schedule Meeting"
          onPress={() => { setFormError(''); setCalendarVisible(false); setOpenDropdown(null); setScheduleVisible(true); }}
          style={({ pressed }) => [styles.scheduleButton, pressed && styles.buttonPressed]}
        >
          <Text style={styles.scheduleButtonText}>+ Schedule Meeting</Text>
        </Pressable>

        <View style={styles.summaryList}>
          {summaryCards.map((item) => (
            <View key={item.label} style={styles.summaryCard}>
              <View style={[styles.summaryIcon, { backgroundColor: item.color + '22' }]}>
                <SymbolView name={{ ios: item.icon, android: item.androidIcon, web: item.androidIcon }} size={17} tintColor={item.color} />
              </View>
              <View style={styles.summaryCopy}>
                <Text style={styles.summaryValue}>{item.label === 'Total Session' ? allCount : item.label === 'Upcoming Session' ? upcomingCount : item.label === 'Recent Meeting' ? recentCount : item.value}</Text>
                <Text style={styles.summaryLabel}>{item.label}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.tabs}>
          {sections.map((item) => {
            const selected = item.id === activeSection;
            const count = item.id === 'all-meetings' ? allCount : item.id === 'upcoming-meetings' ? upcomingCount : recentCount;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => onSelectSection?.(item.id)}
                style={({ pressed }) => [styles.tab, selected && styles.activeTab, pressed && styles.buttonPressed]}
              >
                <Text style={[styles.tabLabel, selected && styles.activeTabLabel]}>
                  {item.label} ({count})
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.searchBox}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={18} tintColor="#A7AEC8" />
          <TextInput
            accessibilityLabel="Search meetings by title or agenda"
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Search meetings by title, agenda"
            placeholderTextColor="#A7AEC8"
            style={styles.searchInput}
          />
        </View>

        <View style={styles.meetingList}>
          {filteredMeetings.length ? filteredMeetings.map((meeting) => (
            <View key={meeting.id} style={styles.meetingCard}>
              <View style={styles.meetingCardTop}>
                <Text style={[styles.meetingType, meeting.kind === 'recent' && styles.recentType]}>
                  {meeting.kind === 'recent' ? 'Completed Session' : 'Upcoming Meeting'}
                </Text>
                <Text style={styles.dateDuration}>{meeting.date} • {meeting.duration}</Text>
              </View>
              <Text style={styles.meetingTitle}>{meeting.title}</Text>
              <Text style={styles.meetingMeta}>{meeting.platform}  •  {meeting.time}</Text>
              <Text style={styles.agenda}>{meeting.agenda}</Text>
              <View style={styles.meetingCardFooter}>
                <View style={styles.avatarList}>
                  {meeting.participants.map((person, index) => (
                    <View key={person} style={[styles.avatar, index > 0 && styles.avatarOverlap, { zIndex: meeting.participants.length - index }]}>
                      <Text style={styles.avatarText}>{person}</Text>
                    </View>
                  ))}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View meeting details"
                  onPress={() => {
                    setSelectedMeeting(meeting);
                    setDetailsVisible(true);
                  }}
                  style={({ pressed }) => [styles.meetingAction, pressed && styles.buttonPressed]}
                >
                  <Text style={styles.meetingActionText}>View Details</Text>
                </Pressable>
              </View>
            </View>
          )) : (
            <View style={styles.emptyState}>
              <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={26} tintColor="#A7AEC8" />
              <Text style={styles.emptyTitle}>No meetings found</Text>
              <Text style={styles.emptyCopy}>Try another search or choose a different section.</Text>
            </View>
          )}
        </View>
      </ScrollView>



      <Modal visible={menuVisible} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setMenuVisible(false)}>
        <View style={styles.drawerBackdrop}>
          <Pressable style={styles.drawerScrim} onPress={() => setMenuVisible(false)} accessibilityRole="button" accessibilityLabel="Close navigation menu" />
          <View style={styles.drawerPanel}>
            <View style={styles.drawerBrand}>
              <View style={styles.brandMark}><Text style={styles.brandMarkText}>N</Text></View>
              <Text style={styles.brandName}>NEXUS</Text>
              <Pressable style={styles.drawerClose} onPress={() => setMenuVisible(false)} accessibilityRole="button" accessibilityLabel="Close menu">
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            {[
              ['⌂', 'Home'],
              ['◷', 'Tracker'],
              ['◎', 'Goals'],
              ['▤', 'Knowledge & Meetings'],
              ['♙', 'People'],
            ].map(([icon, label]) => (
              <Pressable key={label} style={[styles.drawerItem, label === 'Knowledge & Meetings' && styles.drawerItemActive]} onPress={() => {
                setMenuVisible(false);
                const paths = { Home: '/dashboard', Tracker: '/tracker/reporting', Goals: '/goals/my-goals', 'Knowledge & Meetings': '/knowledge/all-meetings', People: '/people' };
                if (label === 'Home') onBack?.();
                else if (paths[label] && label !== 'Knowledge & Meetings') onNavigate?.(paths[label]);
              }}>
                <Text style={styles.drawerItemIcon}>{icon}</Text>
                <Text style={[styles.drawerItemLabel, label === 'Knowledge & Meetings' && styles.drawerItemLabelActive]}>{label}</Text>
              </Pressable>
            ))}
            <View style={styles.drawerBottom}>
              {['Settings', 'Integrations', 'Log Out'].map((label) => (
                <Pressable key={label} style={styles.drawerItem} onPress={() => {
                  setMenuVisible(false);
                  if (label === 'Settings') onNavigate?.('/general-settings');
                  else if (label === 'Log Out') onNavigate?.('/');
                  else Alert.alert('Integrations', 'Integrations settings are not part of these screens yet.');
                }}>
                  <Text style={styles.drawerItemIcon}>•</Text>
                  <Text style={styles.drawerItemLabel}>{label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={scheduleVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => { setScheduleVisible(false); setOpenDropdown(null); setCalendarVisible(false); }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.scheduleModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule New Meeting</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close schedule form"
                onPress={() => { setScheduleVisible(false); setOpenDropdown(null); setCalendarVisible(false); }}
                hitSlop={10}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>

            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formContent}
            >
              <Text style={styles.fieldLabel}>Meeting Title<Text style={styles.requiredMark}>*</Text></Text>
              <TextInput
                value={meetingTitle}
                onChangeText={setMeetingTitle}
                placeholder="e.g. Sprint 24 Planning & Estimation"
                placeholderTextColor="#737887"
                maxLength={120}
                style={styles.formInput}
              />

              <View style={styles.formRow}>
                <View style={styles.formColumn}>
                  <Text style={styles.fieldLabel}>Classification</Text>
                  <DropdownField
                    value={classification}
                    isOpen={openDropdown === 'classification'}
                    onPress={() => {
                      setCalendarVisible(false);
                      setOpenDropdown(openDropdown === 'classification' ? null : 'classification');
                    }}
                    options={['Upcoming Meeting', 'Recent/Past Notes']}
                    onSelect={(value) => { setClassification(value); setOpenDropdown(null); }}
                  />
                </View>
                <View style={styles.formColumn}>
                  <Text style={styles.fieldLabel}>Platform</Text>
                  <DropdownField
                    value={platform}
                    isOpen={openDropdown === 'platform'}
                    onPress={() => {
                      setCalendarVisible(false);
                      setOpenDropdown(openDropdown === 'platform' ? null : 'platform');
                    }}
                    options={['Google Meet', 'Zoom', 'Microsoft Teams', 'In Person']}
                    onSelect={(value) => { setPlatform(value); setOpenDropdown(null); }}
                  />
                </View>
              </View>

              <View style={styles.formRow}>
                <View style={styles.formColumn}>
                  <Text style={styles.fieldLabel}>Date & Day</Text>
                  <View style={styles.datePickerField}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Choose meeting date, ${meetingDate}`}
                      accessibilityState={{ expanded: calendarVisible }}
                      onPress={() => {
                        setOpenDropdown(null);
                        const selectedDate = getDateFromInput(meetingDate);
                        const visibleDate = selectedDate && (!minimumMeetingDate || selectedDate >= minimumMeetingDate)
                          ? selectedDate
                          : minimumMeetingDate || new Date();
                        setCalendarMonth(new Date(visibleDate.getFullYear(), visibleDate.getMonth(), 1));
                        setCalendarVisible(!calendarVisible);
                      }}
                      style={styles.dateButton}
                    >
                      <Text style={styles.dateButtonText}>{meetingDate}</Text>
                      <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={15} tintColor="#B7BAC4" />
                    </Pressable>
                    <Text style={[
                      styles.dateHelper,
                      meetingDateIsPast && styles.dateHelperError,
                    ]}>
                      {meetingDateIsPast
                        ? 'Choose today or a future date'
                        : getWeekdayLabel(meetingDate)}
                    </Text>
                    {calendarVisible ? (
                      <CalendarPicker
                        month={calendarMonth}
                        selectedDate={getDateFromInput(meetingDate)}
                        minimumDate={minimumMeetingDate}
                        onChangeMonth={setCalendarMonth}
                        onSelect={(date) => {
                          setMeetingDate(formatDate(date));
                          setCalendarVisible(false);
                        }}
                      />
                    ) : null}
                  </View>
                </View>
                <View style={styles.formColumn}>
                  <Text style={styles.fieldLabel}>Time Slot</Text>
                  <View style={styles.timeRow}>
                    <View style={styles.formColumn}>
                      <TextInput
                        value={startTime}
                        onChangeText={setStartTime}
                        placeholder="10:00 AM"
                        placeholderTextColor="#737887"
                        style={[styles.formInput, styles.timeInput]}
                      />
                    </View>
                    <Text style={styles.timeTo}>to</Text>
                    <View style={styles.formColumn}>
                      <TextInput
                        value={endTime}
                        onChangeText={setEndTime}
                        placeholder="11:00 AM"
                        placeholderTextColor="#737887"
                        style={[styles.formInput, styles.timeInput]}
                      />
                    </View>
                  </View>
                </View>
              </View>

              <Text style={styles.fieldLabel}>{platform === 'In Person' ? 'Meeting Location' : 'Meeting Link'}<Text style={styles.requiredMark}>*</Text></Text>
              <TextInput
                value={meetingLink}
                onChangeText={setMeetingLink}
                placeholder={platform === 'In Person' ? 'Enter meeting location' : 'https://meet.google.com/...'}
                placeholderTextColor="#737887"
                autoCapitalize="none"
                style={styles.formInput}
              />

              <Text style={styles.fieldLabel}>Agenda & Topics</Text>
              <TextInput
                value={agenda}
                onChangeText={setAgenda}
                placeholder="Outline discussion goals and key takeaways..."
                placeholderTextColor="#737887"
                multiline
                textAlignVertical="top"
                style={[styles.formInput, styles.agendaInput]}
              />

              {formError ? <Text style={styles.formError}>{formError}</Text> : null}

              <View style={styles.formActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => { setScheduleVisible(false); setOpenDropdown(null); setCalendarVisible(false); }}
                  style={({ pressed }) => [styles.cancelButton, pressed && styles.buttonPressed]}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    if (!meetingTitle.trim()) {
                      setFormError('Please enter a meeting title.');
                      return;
                    }
                    const trimmedTitle = meetingTitle.trim();
                    if (trimmedTitle.length > 120) {
                      setFormError('Meeting title cannot exceed 120 characters.');
                      return;
                    }
                    if (!/[\p{L}]/u.test(trimmedTitle)) {
                      setFormError('Meeting title must include at least one letter.');
                      return;
                    }
                    if (!/^[\p{L}\p{N}\s&'’(),.!:/+_-]+$/u.test(trimmedTitle)) {
                      setFormError('Meeting title contains unsupported characters.');
                      return;
                    }
                    if (!/^\d{2}-\d{2}-\d{4}$/.test(meetingDate.trim())) {
                      setFormError('Please enter the date in DD-MM-YYYY format.');
                      return;
                    }
                    const parsedDate = getDateFromInput(meetingDate.trim());
                    if (!parsedDate) {
                      setFormError('Please enter a valid calendar date.');
                      return;
                    }
                    if (isUpcomingClassification && parsedDate < getTodayDate()) {
                      setFormError('Upcoming meetings cannot be scheduled in the past.');
                      return;
                    }
                    const timePattern = /^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i;
                    if (!timePattern.test(startTime.trim()) || !timePattern.test(endTime.trim())) {
                      setFormError('Enter start and end times in 10:00 AM format.');
                      return;
                    }
                    const startMinutes = getTimeInMinutes(startTime);
                    const endMinutes = getTimeInMinutes(endTime);
                    if (endMinutes <= startMinutes) {
                      setFormError('End time must be later than start time on the same day.');
                      return;
                    }
                    const today = getTodayDate();
                    if (isUpcomingClassification && parsedDate.getTime() === today.getTime()) {
                      const now = new Date();
                      if (startMinutes <= now.getHours() * 60 + now.getMinutes()) {
                        setFormError('Start time must be later than the current time for today.');
                        return;
                      }
                    }
                    if (!meetingLink.trim()) {
                      setFormError(platform === 'In Person' ? 'Please enter the meeting location.' : 'Please enter the meeting link.');
                      return;
                    }
                    if (platform !== 'In Person') {
                      try {
                        const parsedLink = new URL(meetingLink.trim());
                        if (!['http:', 'https:'].includes(parsedLink.protocol) || !parsedLink.hostname) {
                          setFormError('Enter a valid meeting URL starting with https:// or http://.');
                          return;
                        }
                      } catch {
                        setFormError('Enter a valid meeting URL starting with https:// or http://.');
                        return;
                      }
                    }
                    const isRecent = classification.toLowerCase().includes('recent');
                    setCreatedMeetings((current) => [{
                      id: `local-${Date.now()}`,
                      title: trimmedTitle,
                      team: 'NEXUS',
                      kind: isRecent ? 'recent' : 'upcoming',
                      date: `${getWeekdayLabel(meetingDate)}, ${meetingDate}`,
                      duration: 'Scheduled',
                      platform,
                      time: `${startTime} – ${endTime}`,
                      agenda: agenda.trim() || 'No agenda added.',
                      participants: ['You'],
                      takeaways: [],
                      actions: [],
                      link: platform === 'In Person' ? null : meetingLink.trim(),
                      location: platform === 'In Person' ? meetingLink.trim() : '',
                    }, ...current]);
                    setFormError('');
                    setScheduleVisible(false);
                    setOpenDropdown(null);
                    setCalendarVisible(false);
                  }}
                  style={({ pressed }) => [styles.submitButton, pressed && styles.buttonPressed]}
                >
                  <Text style={styles.submitButtonText}>Schedule Meeting</Text>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={detailsVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setDetailsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.notesModal}>
            <View style={styles.notesHeader}>
              <View style={styles.notesHeaderCopy}>
                <Text style={[styles.detailsStatusTag, !isUpcomingDetail && styles.completedDetailsTag]}>
                  {isUpcomingDetail ? 'Upcoming Meeting' : 'Completed Session'}
                </Text>
                <Text style={[styles.notesTitle, styles.detailNotesTitle]}>
                  {selectedMeeting?.title || 'Meeting Notes'}
                </Text>
                <Text style={styles.notesMeta}>
                  {`Date: ${selectedMeeting?.date || ''}  •  Time: ${selectedMeeting?.time || ''}  •  Platform: ${selectedMeeting?.platform || ''}`}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isUpcomingDetail ? 'Close meeting details' : 'Close meeting notes'}
                onPress={() => setDetailsVisible(false)}
                hitSlop={10}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </Pressable>
            </View>
            <ScrollView
              contentContainerStyle={[styles.notesContent, styles.detailNotesContent]}
              showsVerticalScrollIndicator={false}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={meetingResourceAccessibilityLabel}
                onPress={() => isUpcomingDetail ? openMeetingLink(selectedMeeting) : openMeetingRecording(selectedMeeting)}
                style={({ pressed }) => [styles.meetingLinkButton, pressed && styles.buttonPressed]}
              >
                <SymbolView name={meetingResourceIcon} size={14} tintColor="#65A8FF" />
                <Text style={styles.meetingLinkButtonText}>{meetingResourceLabel}</Text>
              </Pressable>
              <NotesSection
                icon="text.alignleft"
                androidIcon="notes"
                title="Agenda & Discussion Topics"
                compact
                items={[selectedMeeting?.agenda || 'Review the meeting agenda and discussion points.']}
              />
              <NotesSection
                icon="checkmark.circle"
                androidIcon="task_alt"
                title="Key Takeaway & Decisions"
                tintColor="#5CE084"
                compact
                items={selectedMeeting?.takeaways?.length
                  ? selectedMeeting.takeaways
                  : isUpcomingDetail
                    ? detailTakeaways
                    : ['Key decisions and outcomes were captured for the team.', 'Follow-up topics will be reviewed in the next session.']}
              />
              <NotesSection
                icon="checklist"
                androidIcon="checklist"
                title={`Action Items(${detailActionCount})`}
                compact
                items={selectedMeeting?.actions?.length
                  ? selectedMeeting.actions
                  : isUpcomingDetail
                    ? detailActions
                    : ['Share the meeting summary with the team.', 'Confirm owners and due dates for follow-up tasks.', 'Review progress at the next meeting.']}
              />
              <View style={[styles.notesSection, styles.notesSectionCompact]}>
                <View style={styles.notesSectionHeading}>
                  <SymbolView name={{ ios: 'person.3.fill', android: 'groups', web: 'groups' }} size={15} tintColor="#C35BFF" />
                  <Text style={styles.notesSectionTitle}>Participants({selectedMeeting?.participants?.length || 0})</Text>
                </View>
                <View style={styles.notesParticipants}>
                  {(selectedMeeting?.participants || []).map((person, index) => (
                    <View key={`${person}-${index}`} style={styles.notesParticipant}>
                      <View style={[styles.notesAvatar, { backgroundColor: ['#9B4DE0', '#35B96B', '#328CE5', '#E08B35'][index % 4] }]}>
                        <Text style={styles.notesAvatarText}>{person}</Text>
                      </View>
                      <View style={styles.notesParticipantCopy}>
                        <Text style={styles.notesParticipantName}>{participantDetails(person).name}</Text>
                        <Text style={styles.notesParticipantRole}>{participantDetails(person).role}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>
            <View style={styles.notesFooter}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDetailsVisible(false)}
                style={({ pressed }) => [styles.cancelButton, pressed && styles.buttonPressed]}
              >
                <Text style={styles.cancelButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function NotesSection({ icon, androidIcon, title, items, tintColor = '#65A8FF', compact = false }) {
  return (
    <View style={[styles.notesSection, compact && styles.notesSectionCompact]}>
      <View style={styles.notesSectionHeading}>
        <SymbolView name={{ ios: icon, android: androidIcon, web: androidIcon }} size={15} tintColor={tintColor} />
        <Text style={styles.notesSectionTitle}>{title}</Text>
      </View>
      {items.map((item, index) => (
        <View key={`${title}-${index}`} style={styles.notesBulletRow}>
          <View style={styles.notesBullet} />
          <Text style={styles.notesBulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function participantDetails(initials) {
  const participants = {
    JA: { name: 'Jagadeep', role: 'VP of Engineering' },
    AR: { name: 'Alex Rivera', role: 'Lead Frontend Engineer' },
    SC: { name: 'Sarah Chen', role: 'Security Director' },
    MV: { name: 'Marcus Vance', role: 'VP of Product' },
    DK: { name: 'David Kim', role: 'DevOps Architect' },
    ER: { name: 'Elena Rostova', role: 'Product Designer' },
    PP: { name: 'Priya Patel', role: 'Backend Engineer' },
  };
  return participants[initials] || { name: initials, role: 'Participant' };
}

function openMeetingLink(meeting) {
  if (meeting.platform === 'In Person') {
    Alert.alert('Meeting Location', meeting.location || 'A meeting location has not been added yet.');
    return;
  }
  if (!meeting.link) {
    Alert.alert('Meeting link unavailable', 'A join link has not been added to this sample meeting yet.');
    return;
  }
  Linking.openURL(meeting.link).catch(() => {
    Alert.alert('Unable to open meeting', 'Please check the meeting link and try again.');
  });
}

function openMeetingRecording(meeting) {
  if (!meeting.recordingLink) {
    Alert.alert('Recording unavailable', 'A recording has not been added to this completed meeting yet.');
    return;
  }
  Linking.openURL(meeting.recordingLink).catch(() => {
    Alert.alert('Unable to open recording', 'Please check the recording link and try again.');
  });
}

function DropdownField({ value, isOpen, onPress, options, onSelect }) {
  return (
    <View style={styles.dropdownWrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={onPress}
        style={styles.dropdownButton}
      >
        <Text numberOfLines={1} style={styles.dropdownValue}>{value}</Text>
        <Text style={styles.dropdownChevron}>{isOpen ? '⌃' : '⌄'}</Text>
      </Pressable>
      {isOpen ? (
        <View style={styles.dropdownOptions}>
          {options.map((option) => (
            <Pressable
              key={option}
              onPress={() => onSelect(option)}
              style={({ pressed }) => [styles.dropdownOption, pressed && styles.dropdownOptionPressed]}
            >
              <Text style={[styles.dropdownOptionText, option === value && styles.dropdownOptionSelected]}>{option}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function CalendarPicker({ month, selectedDate, minimumDate, onChangeMonth, onSelect }) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const previousMonth = new Date(year, monthIndex - 1, 1);
  const previousMonthDisabled = minimumDate
    && (previousMonth.getFullYear() < minimumDate.getFullYear()
      || (previousMonth.getFullYear() === minimumDate.getFullYear() && previousMonth.getMonth() < minimumDate.getMonth()));
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const days = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (days.length % 7 !== 0) days.push(null);

  return (
    <View style={styles.calendar}>
      <View style={styles.calendarHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          accessibilityState={{ disabled: Boolean(previousMonthDisabled) }}
          disabled={Boolean(previousMonthDisabled)}
          onPress={() => onChangeMonth(previousMonth)}
          style={[styles.calendarNavigation, previousMonthDisabled && styles.calendarNavigationDisabled]}
        >
          <Text style={styles.calendarNavigationText}>‹</Text>
        </Pressable>
        <Text style={styles.calendarMonth}>
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={() => onChangeMonth(new Date(year, monthIndex + 1, 1))}
          style={styles.calendarNavigation}
        >
          <Text style={styles.calendarNavigationText}>›</Text>
        </Pressable>
      </View>
      <View style={styles.calendarGrid}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <Text key={`weekday-${index}`} style={styles.calendarWeekday}>{day}</Text>
        ))}
        {days.map((day, index) => {
          if (!day) return <View key={`empty-${index}`} style={styles.calendarDayCell} />;
          const date = new Date(year, monthIndex, day);
          const selected = selectedDate?.getFullYear() === year
            && selectedDate?.getMonth() === monthIndex
            && selectedDate?.getDate() === day;
          const disabled = Boolean(minimumDate && date < minimumDate);
          return (
            <Pressable
              key={`day-${day}`}
              accessibilityRole="button"
              accessibilityLabel={date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              accessibilityState={{ selected, disabled }}
              disabled={disabled}
              onPress={() => onSelect(date)}
              style={[styles.calendarDayCell, selected && styles.calendarDaySelected, disabled && styles.calendarDayDisabled]}
            >
              <Text style={[styles.calendarDayText, selected && styles.calendarDaySelectedText, disabled && styles.calendarDayDisabledText]}>{day}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function getDateFromInput(value) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${date.getFullYear()}`;
}

function getTodayDate() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function getTimeInMinutes(value) {
  const match = /^(0?([1-9]|1[0-2])):([0-5]\d)\s?(AM|PM)$/i.exec(value.trim());
  if (!match) return NaN;
  const hour = Number(match[1]) % 12 + (match[4].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(match[3]);
}

function getWeekdayLabel(value) {
  const date = getDateFromInput(value);
  return date ? date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Choose a valid date';
}
