import { useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './team-goals.styles';

const tabs = [
  { id: 'strategy-map', label: 'Strategy map' },
  { id: 'team-goals', label: 'Team goals' },
  { id: 'my-goals', label: 'My goals' },
];

const departments = ['Engineering', 'Design', 'Product', 'Operations', 'Sales'];

const initialTeams = [
  {
    name: 'Engineering',
    status: 'At risk',
    progress: 21,
    goals: [
      {
        id: 'eng-cicd',
        title: 'Deliver Automated CI/CD Pipeline & 85% Code Coverage',
        description: 'Pipelines deployed; automated tests running on every pull request.',
        owner: 'Naveen',
        status: 'On track',
        progress: 80,
        period: 'Q1 FY26',
        dueDate: 'Mar 31, 2026',
      },
      {
        id: 'eng-multitenancy',
        title: 'Enterprise Multi-Tenancy & Data Isolation Audit',
        description: 'Strengthen tenant boundaries with automated isolation checks across services.',
        owner: 'Raja',
        status: 'At risk',
        progress: 35,
        period: 'Q2 FY26',
        dueDate: 'May 30, 2026',
      },
      {
        id: 'eng-deploy',
        title: 'Reduce Deployment Lead Time',
        description: 'Streamline build and release steps for faster, safer deployments.',
        owner: 'Sathish',
        status: 'On track',
        progress: 3,
        period: 'Q2 FY26',
        dueDate: 'Jun 15, 2026',
      },
      {
        id: 'eng-monitor',
        title: 'Expand Platform Observability',
        description: 'Add service-level dashboards and actionable reliability alerts.',
        owner: 'Mani',
        status: 'On track',
        progress: 3,
        period: 'Q2 FY26',
        dueDate: 'Jun 20, 2026',
      },
      {
        id: 'eng-incidents',
        title: 'Improve Incident Response Readiness',
        description: 'Standardize on-call runbooks and incident review practices.',
        owner: 'Giri',
        status: 'On track',
        progress: 1,
        period: 'Q3 FY26',
        dueDate: 'Aug 10, 2026',
      },
      {
        id: 'eng-docs',
        title: 'Document Core Service Architecture',
        description: 'Keep service ownership and architecture references up to date.',
        owner: 'Ramesh',
        status: 'On track',
        progress: 4,
        period: 'Q3 FY26',
        dueDate: 'Sep 01, 2026',
      },
    ],
  },
  {
    name: 'Design',
    status: 'On track',
    progress: 64,
    goals: [
      {
        id: 'design-system',
        title: 'Complete Shared Design System',
        description: 'Deliver accessible components and usage guidance across the product.',
        owner: 'Sam',
        status: 'Completed',
        progress: 100,
        period: 'Q1 FY26',
        dueDate: 'Mar 15, 2026',
      },
      {
        id: 'design-research',
        title: 'Improve Customer Research Coverage',
        description: 'Run regular research sessions across key customer segments.',
        owner: 'Sathish',
        status: 'On track',
        progress: 67,
        period: 'Q2 FY26',
        dueDate: 'May 30, 2026',
      },
    ],
  },
  {
    name: 'Product',
    status: 'On track',
    progress: 58,
    goals: [
      {
        id: 'product-adoption',
        title: 'Increase Product Adoption',
        description: 'Improve discovery and first-use journeys for core workflows.',
        owner: 'Ajay',
        status: 'On track',
        progress: 58,
        period: 'Q2 FY26',
        dueDate: 'Jun 30, 2026',
      },
    ],
  },
  {
    name: 'Operations',
    status: 'At risk',
    progress: 42,
    goals: [
      {
        id: 'ops-response',
        title: 'Improve Support Response Times',
        description: 'Reduce customer wait times with clear triage ownership.',
        owner: 'Ramesh',
        status: 'At risk',
        progress: 42,
        period: 'Q2 FY26',
        dueDate: 'Jun 30, 2026',
      },
    ],
  },
  {
    name: 'Sales',
    status: 'On track',
    progress: 76,
    goals: [
      {
        id: 'sales-pipeline',
        title: 'Improve Qualified Pipeline Coverage',
        description: 'Increase qualified opportunities across target accounts.',
        owner: 'Mani',
        status: 'On track',
        progress: 76,
        period: 'Q2 FY26',
        dueDate: 'Jun 30, 2026',
      },
    ],
  },
];

const initialGoalForm = {
  title: '',
  department: 'Engineering',
  period: '',
  owner: 'Naveen Raj P',
  dueDate: '',
  summary: '',
};

const ownerOptions = ['Naveen Raj P', 'Naveen', 'Raja', 'Sathish', 'Mani', 'Giri', 'Ramesh', 'Sam', 'Ajay'];

export default function TeamGoalsScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [teams, setTeams] = useState(initialTeams);
  const [departmentFilter, setDepartmentFilter] = useState('All Department');
  const [search, setSearch] = useState('');
  const [createVisible, setCreateVisible] = useState(false);
  const [goalForm, setGoalForm] = useState(initialGoalForm);
  const [formError, setFormError] = useState('');
  const [openSelect, setOpenSelect] = useState(null);

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else router.replace('/dashboard');
  };

  const openCreateForm = () => {
    setGoalForm(initialGoalForm);
    setFormError('');
    setOpenSelect(null);
    setCreateVisible(true);
  };

  const createTeamGoal = () => {
    const title = goalForm.title.trim();
    const department = goalForm.department.trim();
    if (!title || !department) {
      setFormError('Goal name and department are required.');
      return;
    }

    const newGoal = {
      id: `team-goal-${Date.now()}`,
      title,
      description: goalForm.summary.trim(),
      owner: goalForm.owner.trim() || 'Unassigned',
      status: 'On track',
      progress: 0,
      period: goalForm.period.trim() || 'Not set',
      dueDate: goalForm.dueDate.trim() || 'Not set',
    };

    setTeams((current) => {
      const existingTeam = current.find((team) => team.name.toLowerCase() === department.toLowerCase());
      if (!existingTeam) {
        return [...current, {
          name: department,
          status: 'On track',
          progress: 0,
          goals: [newGoal],
        }];
      }

      return current.map((team) => (
        team === existingTeam
          ? {
            ...team,
            goals: [newGoal, ...team.goals],
            progress: Math.round(team.goals.reduce((total, goal) => total + goal.progress, 0) / (team.goals.length + 1)),
          }
          : team
      ));
    });
    setDepartmentFilter(department);
    setSearch('');
    setCreateVisible(false);
    setGoalForm(initialGoalForm);
    setOpenSelect(null);
  };

  const normalizedSearch = search.trim().toLowerCase();
  const visibleTeams = teams
    .filter((team) => departmentFilter === 'All Department' || team.name === departmentFilter)
    .map((team) => {
      const matchingGoals = team.goals.filter((goal) => (
        [goal.title, goal.description, goal.owner, goal.status, goal.period]
          .some((value) => value.toLowerCase().includes(normalizedSearch))
      ));
      const teamMatchesSearch = team.name.toLowerCase().includes(normalizedSearch);
      return {
        ...team,
        visibleGoals: teamMatchesSearch ? team.goals : matchingGoals,
      };
    })
    .filter((team) => team.name.toLowerCase().includes(normalizedSearch) || team.visibleGoals.length > 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.panel}>
        <View style={styles.heading}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={goBack}
            style={styles.backButton}
          >
            <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={20} tintColor="#F4F5FA" />
          </Pressable>
          <Text style={styles.title}>Team Goals</Text>
          <View style={styles.headingSpacer} />
          <View style={styles.assistanceButton}>
            <Text style={styles.assistanceText}>Need Assistance</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {tabs.map((tab) => {
            const selected = tab.id === 'team-goals';
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => router.push(`/goals/${tab.id}`)}
                style={[styles.tab, selected && styles.selectedTab]}
              >
                <Text style={[styles.tabText, selected && styles.selectedTabText]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, styles.departmentIcon]}>
                <SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={20} tintColor="#4F79FF" />
              </View>
              <Text style={styles.statText}>
                <Text style={styles.statNumber}>{teams.length} Active Departments</Text>
                {'\n'}Collaborating teams
              </Text>
            </View>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, styles.completedIcon]}>
                <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={17} tintColor="#79D984" />
              </View>
              <Text style={styles.statText}>
                <Text style={styles.statNumber}>Completed Team Goals</Text>
                {'\n'}<Text style={styles.completedCount}>2/10</Text> 17% completion rate
              </Text>
            </View>
          </View>

          <View style={styles.actionRow}>
            <View style={styles.velocityCard}>
              <View style={[styles.statIcon, styles.velocityIcon]}>
                <SymbolView name={{ ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' }} size={19} tintColor="#F4B84D" />
              </View>
              <Text style={styles.statText}>
                <Text style={styles.velocityNumber}>42%</Text> Execution Velocity
                {'\n'}Avg sprint progress
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create Team Goal"
              onPress={openCreateForm}
              style={styles.createTeamGoalButton}
            >
              <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor="#FFFFFF" />
              <Text style={styles.createTeamGoalText}>Create Team Goal</Text>
            </Pressable>
          </View>

          <TextInput
            accessibilityLabel="Search objectives, teams, owners"
            value={search}
            onChangeText={setSearch}
            placeholder="Search objectives, teams, owners..."
            placeholderTextColor="#A1A2AA"
            style={styles.searchInput}
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.departmentFilters}
          >
            {['All Department', ...new Set([...departments, ...teams.map((team) => team.name)])].map((department) => {
              const selected = departmentFilter === department;
              return (
                <Pressable
                  key={department}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter ${department}`}
                  accessibilityState={{ selected }}
                  onPress={() => setDepartmentFilter(department)}
                  style={[styles.departmentChip, selected && styles.departmentChipSelected]}
                >
                  <Text style={[styles.departmentChipText, selected && styles.departmentChipSelectedText]}>
                    {department}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {visibleTeams.map((team) => (
            <TeamSection key={team.name} team={team} />
          ))}
          {visibleTeams.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No team goals match your search.</Text>
            </View>
          ) : null}
        </ScrollView>

      </View>

      <Modal
        visible={createVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close create team goal form"
            onPress={() => setCreateVisible(false)}
            style={styles.modalBackdrop}
          />
          <View style={styles.createDialog}>
            <View style={styles.dialogHeader}>
              <Text style={styles.dialogTitle}>Create Team Goal</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close create team goal form"
                onPress={() => setCreateVisible(false)}
                style={styles.closeDialogButton}
              >
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={18} tintColor="#F4F5FA" />
              </Pressable>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.dialogContent}
            >
              <FormField
                label="Goal title*"
                accessibilityLabel="Goal title"
                value={goalForm.title}
                placeholder="e.g. Expand automated test coverage to 90%"
                onChangeText={(value) => {
                  setGoalForm((current) => ({ ...current, title: value }));
                  setFormError('');
                }}
              />
              <View style={styles.formRow}>
                <View style={styles.formColumn}>
                  <SelectField
                    label="Department*"
                    accessibilityLabel="Department"
                    value={goalForm.department}
                    options={[...new Set([...departments, ...teams.map((team) => team.name)])]}
                    expanded={openSelect === 'department'}
                    onToggle={() => setOpenSelect((current) => (current === 'department' ? null : 'department'))}
                    onSelect={(value) => {
                      setGoalForm((current) => ({ ...current, department: value }));
                      setOpenSelect(null);
                      setFormError('');
                    }}
                  />
                </View>
                <View style={styles.formColumn}>
                  <FormField
                    label="Time period"
                    accessibilityLabel="Time period"
                    value={goalForm.period}
                    placeholder="e.g. Q1 FY26"
                    onChangeText={(value) => setGoalForm((current) => ({ ...current, period: value }))}
                  />
                </View>
              </View>
              <View style={styles.formRow}>
                <View style={styles.formColumn}>
                  <SelectField
                    label="Owner Name"
                    accessibilityLabel="Owner Name"
                    value={goalForm.owner}
                    options={ownerOptions}
                    expanded={openSelect === 'owner'}
                    onToggle={() => setOpenSelect((current) => (current === 'owner' ? null : 'owner'))}
                    onSelect={(value) => {
                      setGoalForm((current) => ({ ...current, owner: value }));
                      setOpenSelect(null);
                    }}
                  />
                </View>
                <View style={styles.formColumn}>
                  <View style={styles.formField}>
                    <Text style={styles.formLabel}>Due Date</Text>
                    <View style={styles.dueDateField}>
                      <TextInput
                        accessibilityLabel="Due Date"
                        value={goalForm.dueDate}
                        onChangeText={(value) => setGoalForm((current) => ({ ...current, dueDate: value }))}
                        placeholder="dd-mm-yyyy"
                        placeholderTextColor="#999BA3"
                        style={styles.dueDateInput}
                      />
                      <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={17} tintColor="#F4F5FA" />
                    </View>
                  </View>
                </View>
              </View>
              <FormField
                label="Status Note / Summary"
                accessibilityLabel="Status Note / Summary"
                value={goalForm.summary}
                placeholder="Brief update on current sprint alignment..."
                multiline
                onChangeText={(value) => setGoalForm((current) => ({ ...current, summary: value }))}
              />
              {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            </ScrollView>
            <View style={styles.dialogActions}>
              <Pressable onPress={() => setCreateVisible(false)} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable onPress={createTeamGoal} style={styles.submitButton}>
                <Text style={styles.submitText}>Create Goal</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function TeamSection({ team }) {
  const completedCount = team.goals.filter((goal) => goal.status === 'Completed').length;
  return (
    <View style={styles.teamSection}>
      <View style={styles.teamHeading}>
        <View style={styles.teamTitleRow}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={[styles.teamStatus, team.status === 'At risk' && styles.teamStatusAtRisk]}>
            {team.status}
          </Text>
        </View>
        <Text style={styles.teamCompletion}>
          {completedCount} of {team.goals.length} goals completed
        </Text>
        <View style={styles.teamProgressRow}>
          <View style={styles.teamProgressTrack}>
            <View style={[styles.teamProgressFill, { width: `${team.progress}%` }]} />
          </View>
          <Text style={styles.teamProgressText}>{team.progress}%</Text>
        </View>
      </View>
      <View style={styles.goalsOverview}>
        <Text style={styles.goalsOverviewTitle}>Goals Overview</Text>
        <Text style={styles.goalsCount}>{team.visibleGoals.length} Goals</Text>
      </View>
      {team.visibleGoals.map((goal) => (
        <TeamGoalCard key={goal.id} goal={goal} />
      ))}
    </View>
  );
}

function TeamGoalCard({ goal }) {
  return (
    <View style={styles.goalCard}>
      <Text style={styles.goalTitle}>{goal.title}</Text>
      {goal.description ? <Text style={styles.goalDescription}>{goal.description}</Text> : null}
      <View style={styles.ownerStatusRow}>
        <View style={styles.ownerInfo}>
          <View style={styles.ownerAvatar}>
            <Text style={styles.ownerInitial}>{goal.owner.slice(0, 1).toUpperCase()}</Text>
          </View>
          <Text style={styles.ownerName}>{goal.owner}</Text>
        </View>
        <Text style={[
          styles.goalStatus,
          goal.status === 'At risk' && styles.goalStatusAtRisk,
          goal.status === 'Completed' && styles.goalStatusCompleted,
        ]}
        >
          {goal.status}
        </Text>
      </View>
      <View style={styles.goalProgressHeader}>
        <Text style={styles.goalProgressLabel}>Progress</Text>
        <Text style={styles.goalProgressValue}>{goal.progress}%</Text>
      </View>
      <View style={styles.goalProgressTrack}>
        <View style={[styles.goalProgressFill, { width: `${goal.progress}%` }]} />
      </View>
      <View style={styles.goalMetaRow}>
        <View>
          <Text style={styles.goalMetaLabel}>PERIOD</Text>
          <Text style={styles.goalMetaValue}>{goal.period}</Text>
        </View>
        <View style={styles.goalDueDate}>
          <Text style={styles.goalMetaLabel}>DUE DATE</Text>
          <Text style={styles.goalMetaValue}>{goal.dueDate}</Text>
        </View>
      </View>
    </View>
  );
}

function FormField({ label, accessibilityLabel, value, placeholder, onChangeText, multiline = false }) {
  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999BA3"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.formInput, multiline && styles.summaryInput]}
      />
    </View>
  );
}

function SelectField({ label, accessibilityLabel, value, options, expanded, onToggle, onSelect }) {
  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={styles.selectField}
      >
        <Text numberOfLines={1} style={styles.selectFieldText}>{value}</Text>
        <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={17} tintColor="#F4F5FA" />
      </Pressable>
      {expanded ? (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={styles.selectOptions}
          showsVerticalScrollIndicator
        >
          {options.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => onSelect(option)}
              style={styles.selectOption}
            >
              <Text style={styles.selectOptionText}>{option}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}
