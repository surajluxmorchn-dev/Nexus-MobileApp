import MenuDrawer from '@/components/menu/menu';
import NexusLogo from '@/components/nexus-logo';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { CircleCheck, CircleCheckBig, Expand, Shrink, Zap } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { styles } from './home.style';

const taskTabs = ['Upcoming', 'In Progress', 'Completed'];

export default function HomePage({ onLogout, onNavigate }) {
  const [activeTaskTab, setActiveTaskTab] = useState('Completed');
  const [groupBy, setGroupBy] = useState('None');
  const [groupByOpen, setGroupByOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [sprintExpanded, setSprintExpanded] = useState(false);
  const [allSprintsOpen, setAllSprintsOpen] = useState(true);
  const scrollRef = useRef(null);

  const today = new Date();
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const showTasks = !normalizedQuery || ['my tasks', 'upcoming', 'overdue', 'completed', 'warner', 'private'].some((item) => item.includes(normalizedQuery));
  const showSprints = !normalizedQuery || ['jira', 'sprint', 'project', 'active', 'october', 'oct'].some((item) => item.includes(normalizedQuery));
  const showMetrics = !normalizedQuery || ['completed', 'in progress', 'active sprint', 'sprint 0'].some((item) => item.includes(normalizedQuery));
  const hasSearchResults = showTasks || showSprints || showMetrics;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Nexus home"
            onPress={() => {
              setSearchQuery('');
              setSearchOpen(false);
              setMenuVisible(false);
              setNotificationsVisible(false);
              scrollRef.current?.scrollTo({ y: 0, animated: true });
            }}
            style={styles.brand}
          >
            <NexusLogo size={46} />
            <Text style={styles.brandName}>Nexus</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={searchOpen ? 'Close search' : 'Search dashboard'}
              accessibilityState={{ expanded: searchOpen }}
              onPress={() => {
                if (searchOpen) setSearchQuery('');
                setSearchOpen(!searchOpen);
                setMenuVisible(false);
                setNotificationsVisible(false);
              }}
              hitSlop={10}
              style={styles.iconButton}
            >
              <SymbolView
                name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                size={22}
                tintColor="#F4F5FA"
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={notificationsVisible ? 'Close notifications' : 'Notifications'}
              accessibilityState={{ expanded: notificationsVisible }}
              onPress={() => {
                setNotificationsVisible((visible) => !visible);
                setMenuVisible(false);
              }}
              hitSlop={10}
              style={styles.iconButton}
            >
              <NotificationBellIcon />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuVisible ? 'Close menu' : 'Open menu'}
              accessibilityState={{ expanded: menuVisible }}
              onPress={() => {
                setNotificationsVisible(false);
                setMenuVisible((visible) => !visible);
              }}
              hitSlop={10}
              style={styles.iconButton}
            >
              <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={23} tintColor="#F4F5FA" />
            </Pressable>
          </View>
        </View>

        {searchOpen ? (
          <View style={styles.searchBox}>
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={18} tintColor="#9DA6C2" />
            <TextInput
              accessibilityLabel="Search tasks and sprints"
              autoFocus
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search tasks and sprints"
              placeholderTextColor="#8F94A6"
              style={styles.searchInput}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearchQuery('')} hitSlop={8}>
                <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} size={18} tintColor="#9DA6C2" />
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {notificationsVisible ? (
          <View style={styles.headerPanel}>
            <View style={styles.headerPanelHeading}>
              <Text style={styles.headerPanelTitle}>Notifications</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close notifications" onPress={() => setNotificationsVisible(false)} hitSlop={8}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={17} tintColor="#ecfbec" />
              </Pressable>
            </View>
            <Text style={styles.notificationTitle}>You’re all caught up</Text>
            <Text style={styles.notificationCopy}>New task and sprint updates will appear here.</Text>
          </View>
        ) : null}

        <View style={styles.dateRow}>
          <View style={styles.datePill}>
            <SymbolView
              name={{ ios: 'calendar', android: 'calendar-month', web: 'calendar' }}
              size={14}
              tintColor="#FFFFFF"
            />
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
          <View style={styles.periodControl}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Group tasks by ${groupBy}`}
              accessibilityState={{ expanded: groupByOpen }}
              onPress={() => setGroupByOpen((isOpen) => !isOpen)}
              style={styles.periodPill}
            >
              <Text style={styles.periodText}>This week</Text>
              <SymbolView name={{ ios: 'chevron.down', android: 'arrow-drop-down', web: 'arrow-drop-down' }} size={13} tintColor="#F4F5FA" />
            </Pressable>
            {groupByOpen ? (
              <View style={styles.groupByMenu}>
                <Text style={styles.groupByTitle}>Group By</Text>
                {['None', 'Status'].map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: groupBy === option }}
                    onPress={() => {
                      setGroupBy(option);
                      setGroupByOpen(false);
                    }}
                    style={[styles.groupByOption, groupBy === option && styles.groupByOptionSelected]}
                  >
                    <Text style={[styles.groupByOptionText, groupBy === option && styles.groupByOptionTextSelected]}>{option}</Text>
                    {groupBy === option ? <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={15} tintColor="#7E92FF" /> : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Good morning, <Text style={styles.nameAccent}>Jagadeep</Text></Text>
          <Text style={styles.greetingSubtitle}>Here is what is happening across your sprints and assignments for this week.</Text>
        </View>

        {showMetrics ? (
          <View style={styles.metricsRow}>
            <Metric Icon={CircleCheck} color="#71D17B" iconBackground="#294A31" number="0" label="COMPLETED" />
            <Metric Icon={CircleCheckBig} color="#557CFF" iconBackground="#202F5C" number="0" label="IN PROGRESS" />
            <Metric Icon={Zap} color="#E32BEE" iconBackground="#51165B" number="Sprint 0" label="ACTIVE SPRINT" />
          </View>
        ) : null}

        {showTasks ? <View style={styles.panel}>
          <View style={styles.panelHeading}>
            <View style={styles.headingIcon}><Text style={styles.headingInitial}>W</Text></View>
            <View style={styles.headingCopy}>
              <View style={styles.headingTitleRow}>
                <Text style={styles.panelTitle}>My tasks</Text>
                <Text style={styles.privateTag}>▣ Private</Text>
              </View>
              <Text style={styles.panelSubtitle}>0 total assignments</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View all tasks"
              onPress={() => setActiveTaskTab('Upcoming')}
              hitSlop={8}
              style={({ pressed }) => pressed && styles.pressed}
            >
              <Text style={styles.smallAction}>View all ↗</Text>
            </Pressable>
          </View>

          <View style={styles.tabs}>
            {taskTabs.map((tab) => (
              <Pressable
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: activeTaskTab === tab }}
                onPress={() => setActiveTaskTab(tab)}
                style={[styles.tab, activeTaskTab === tab && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTaskTab === tab && styles.activeTabText]}>{tab}</Text>
                <Text style={[styles.tabCount, activeTaskTab === tab && styles.activeTabCount]}>0</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.emptyState}>
            <View style={styles.sparkleIcon}>
              <SymbolView
                name={{ ios: 'sparkles', android: 'auto-awesome', web: 'auto-awesome' }}
                size={20}
                tintColor="#6990FF"
              />
            </View>
            <Text style={styles.emptyTitle}>{activeTaskTab === 'Upcoming' ? 'You are all caught up!' : `No ${activeTaskTab.toLowerCase()} tasks`}</Text>
            <Text style={styles.emptySubtitle}>{activeTaskTab === 'Upcoming' ? 'No upcoming tasks pending for you' : `There are no ${activeTaskTab.toLowerCase()} assignments.`}</Text>
          </View>
        </View> : null}

        {showSprints ? <View style={[styles.panel, styles.sprintsPanel]}>
          <View style={[styles.panelHeading, styles.sprintsPanelHeading]}>
            <View style={styles.projectIcon}>
              <SymbolView
                name={{ ios: 'folder', android: 'folder', web: 'folder' }}
                size={19}
                tintColor="#DCE3F4"
              />
            </View>
            <View style={styles.headingCopy}>
              <Text style={styles.panelTitle}>JIRA Sprints &amp; Project</Text>
              <Text style={styles.panelSubtitle}>4 sprints tracked</Text>
            </View>
            <View style={styles.sprintHeaderActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: allSprintsOpen }}
                accessibilityLabel={allSprintsOpen ? 'Collapse all sprints list' : 'Show all sprints'}
                onPress={() => setAllSprintsOpen((open) => !open)}
                hitSlop={8}
              >
                <Text style={styles.smallAction}>All sprints ↗</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: sprintExpanded }}
                accessibilityLabel={sprintExpanded ? 'Collapse sprint details' : 'Expand sprint details'}
                onPress={() => setSprintExpanded((expanded) => !expanded)}
                style={({ pressed }) => [styles.expandButton, pressed && styles.pressed]}
              >
                {sprintExpanded ? <Shrink size={20} color="#F4F5FA" /> : <Expand size={20} color="#F4F5FA" />}
              </Pressable>
            </View>
          </View>

          <View style={styles.activeSprintControls}>
            <View style={styles.activeSprintHeading}>
              <Text style={styles.sectionTitle}>ACTIVE SPRINT</Text>
              <Text style={styles.liveLabel}>• LIVE</Text>
            </View>
          </View>
          <View style={styles.sprintCard}>
              <View style={styles.sprintTitleRow}>
                <Text style={styles.sprintName}>Sprint 0</Text>
                <Text style={styles.statusTag}>Active Sprint</Text>
              </View>
              <Text style={styles.sprintDescription}>Focus on delivering core sprint milestones on schedule.</Text>
              <View style={styles.progressLabels}>
                <Text style={styles.sprintDescription}>0 of 0 tasks completed</Text>
                <Text style={styles.progressPercent}>0%</Text>
              </View>
              <View style={styles.progressTrack}><View style={styles.progressFill} /></View>
              <View style={styles.sprintFooter}>
                <Text style={styles.sprintDate}>▦ 1 Oct - 8 Oct (1 week)</Text>
                <Text style={styles.openBoard}>Open Sprint Board →</Text>
              </View>
              {sprintExpanded ? (
                <View style={styles.expandedDetails}>
                  <View style={styles.detailGrid}>
                    <SprintDetail label="Start date" value="1 Oct" />
                    <SprintDetail label="End date" value="8 Oct" />
                    <SprintDetail label="Total tasks" value="0" />
                    <SprintDetail label="Completed" value="0" />
                    <SprintDetail label="Pending" value="0" />
                    <SprintDetail label="Progress" value="0%" />
                  </View>
                </View>
              ) : null}
          </View>

          <Text style={[styles.sectionTitle, styles.upcomingTitle]}>UPCOMING SPRINT</Text>
          <Text style={styles.noUpcoming}>No upcoming sprint scheduled yet.</Text>

          {allSprintsOpen ? (
            <>
              <View style={styles.sprintListItem}>
                <Text style={styles.sprintName}>Sprint 0</Text>
                <Text style={styles.sprintDate}>1 Oct - 8 Oct (1 week)</Text>
                <Text style={styles.taskCount}>0/0 done</Text>
              </View>
              <View style={styles.sprintListItem}>
                <View style={styles.sprintTitleRow}>
                  <Text style={styles.sprintName}>Sprint 1</Text>
                  <Text style={styles.statusTag}>Upcoming</Text>
                </View>
                <Text style={styles.sprintDate}>Not scheduled</Text>
              </View>
            </>
          ) : null}
        </View> : null}
        {!hasSearchResults && normalizedQuery ? (
          <View style={styles.noSearchResults}>
            <Text style={styles.emptyTitle}>No matches found</Text>
            <Text style={styles.emptySubtitle}>Try another task, project, or sprint name.</Text>
          </View>
        ) : null}
      </ScrollView>
      <MenuDrawer
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onLogout={onLogout}
        onNavigate={onNavigate}
      />
    </SafeAreaView>
  );
}

function Metric({ Icon, color, iconBackground, number, label }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, { backgroundColor: iconBackground }]}>
        <Icon size={21} color={color} strokeWidth={2.5} />
      </View>
      <View style={styles.metricCopy}>
        <Text style={styles.metricNumber}>{number}</Text>
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
    </View>
  );
}

function SprintDetail({ label, value }) {
  return (
    <View style={styles.detailCell}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function NotificationBellIcon() {
  return (
    <Svg width={23} height={23} viewBox="0 0 24 24" aria-hidden="true">
      <Path
        d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"
        fill="none"
        stroke="#F4F5FA"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}