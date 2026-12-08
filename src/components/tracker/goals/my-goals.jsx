import MenuDrawer from '@/components/menu/menu';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Modal, PanResponder, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './my-goals.styles';

const initialGoals = [
  { id: 'goal-mani', name: 'Mani', status: 'On track', progress: 40, team: 'Engineering', owner: 'Mani' },
  { id: 'goal-raja-engineering', name: 'Raja', status: 'On track', progress: 60, team: 'Engineering', owner: 'Raja' },
  { id: 'goal-naveen', name: 'Naveen', status: 'Completed', progress: 100, team: 'Product', owner: 'Naveen' },
  { id: 'goal-giri', name: 'Giri', status: 'On track', progress: 25, team: 'Product', owner: 'Giri' },
  { id: 'goal-ramesh', name: 'Ramesh', status: 'On track', progress: 75, team: 'Engineering', owner: 'Ramesh' },
  { id: 'goal-sathish', name: 'Sathish', status: 'On track', progress: 55, team: 'Design', owner: 'Sathish' },
  { id: 'goal-sam', name: 'Sam', status: 'On track', progress: 85, team: 'Design', owner: 'Sam' },
  { id: 'goal-raja-product', name: 'Raja', status: 'On track', progress: 30, team: 'Product', owner: 'Raja' },
];

const groupOptions = ['None', 'Status', 'Team', 'Owner'];
const exportColumns = ['Name', 'Status', 'Progress %', 'Time Period', 'Accountable team', 'Owner'];
const initialGoalForm = {
  title: '',
  owner: 'Naveen Raj P (User)',
  timePeriod: 'Q1 FY26',
  team: 'Engineering',
  status: 'On track',
  progress: 0,
  privacy: 'Public to workspace',
};
const goalFormOptions = {
  owner: ['Naveen Raj P (User)', 'Mani', 'Raja', 'Naveen', 'Giri', 'Ramesh', 'Sathish', 'Sam'],
  timePeriod: ['Q1 FY26', 'Q2 FY26', 'Q3 FY26', 'Q4 FY26'],
  team: ['Engineering', 'Product', 'Design'],
  status: ['On track', 'At risk', 'Completed'],
};
const tabs = [
  { id: 'strategy-map', label: 'Strategy Map' },
  { id: 'team-goals', label: 'Team Goals' },
  { id: 'my-goals', label: 'My Goals' },
];

const sortOptions = [
  { id: 'manual', label: 'None (Manual order)' },
  { id: 'name', label: 'Goal Name' },
  { id: 'progress', label: 'Progress' },
  { id: 'status', label: 'Status' },
];

export default function MyGoalsScreen({ initialTab = 'my-goals' }) {
  const router = useRouter();
  const navigation = useNavigation();
  const [goals, setGoals] = useState(initialGoals);
  const [menuVisible, setMenuVisible] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [selectedGoalIds, setSelectedGoalIds] = useState(() => new Set());
  const [goalForm, setGoalForm] = useState(initialGoalForm);
  const [goalFormError, setGoalFormError] = useState('');
  const [ownerOptions, setOwnerOptions] = useState(goalFormOptions.owner);
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [groupMenuVisible, setGroupMenuVisible] = useState(false);
  const [optionsMenuVisible, setOptionsMenuVisible] = useState(false);
  const [sortBy, setSortBy] = useState('manual');
  const [groupBy, setGroupBy] = useState('None');
  const [showCompletedGoals, setShowCompletedGoals] = useState(false);
  const backNavigationLocked = useRef(false);
  const [sliderWidth, setSliderWidth] = useState(1);
  const goalIdSequence = useRef(0);
  const activeTabLabel = tabs.find((tab) => tab.id === initialTab)?.label || 'My Goals';
  const visibleGoals = goals.filter((goal) => showCompletedGoals || goal.status !== 'Completed');
  const sortedGoals = [...visibleGoals].sort((first, second) => {
    if (sortBy === 'name') return first.name.localeCompare(second.name);
    if (sortBy === 'progress') return first.progress - second.progress;
    if (sortBy === 'status') return first.status.localeCompare(second.status);
    return 0;
  });
  const groupField = groupBy === 'Status' ? 'status' : groupBy === 'Team' ? 'team' : 'owner';
  const groupedGoals = sortedGoals.reduce((groups, goal) => {
    const groupName = groupBy === 'None' ? '' : goal[groupField];
    let group = groups.find((item) => item.name === groupName);
    if (!group) {
      group = { name: groupName, goals: [] };
      groups.push(group);
    }
    group.goals.push(goal);
    return groups;
  }, []);

  const handleBack = useCallback(() => {
    if (deleteConfirmVisible) {
      setDeleteConfirmVisible(false);
      return;
    }
    if (createModalVisible) {
      setCreateModalVisible(false);
      setGoalForm(initialGoalForm);
      setGoalFormError('');
      return;
    }
    if (menuVisible || sortMenuVisible || groupMenuVisible || optionsMenuVisible) {
      setMenuVisible(false);
      setSortMenuVisible(false);
      setGroupMenuVisible(false);
      setOptionsMenuVisible(false);
      return;
    }
    if (backNavigationLocked.current || !navigation.canGoBack()) return;

    backNavigationLocked.current = true;
    navigation.goBack();
  }, [createModalVisible, deleteConfirmVisible, groupMenuVisible, menuVisible, navigation, optionsMenuVisible, sortMenuVisible]);

  useEffect(() => {
    const unsubscribeFocus = navigation.addListener('focus', () => {
      backNavigationLocked.current = false;
    });
    const unsubscribeTransition = navigation.addListener('transitionEnd', (event) => {
      if (event.data?.closing) backNavigationLocked.current = false;
    });
    const hardwareBackSubscription = Platform.OS === 'web'
      ? null
      : BackHandler.addEventListener('hardwareBackPress', () => {
        handleBack();
        return true;
      });

    return () => {
      unsubscribeFocus();
      unsubscribeTransition();
      hardwareBackSubscription?.remove();
    };
  }, [handleBack, navigation]);

  const navigate = (destination) => {
    setMenuVisible(false);
    if (destination === 'tracker/goals') return true;
    if (destination === 'tracker/reporting') router.push('/tracker/reporting');
    else if (destination === 'profile') router.push('/profile');
    else if (destination === 'setting') router.push('/general-settings');
    else if (destination === 'work/home') router.push('/dashboard');
    else return false;
    return true;
  };

  const sliderPanResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      const progress = Math.round((event.nativeEvent.locationX / sliderWidth) * 100);
      setGoalForm((current) => ({ ...current, progress: Math.max(0, Math.min(100, progress)) }));
    },
    onPanResponderMove: (event) => {
      const progress = Math.round((event.nativeEvent.locationX / sliderWidth) * 100);
      setGoalForm((current) => ({ ...current, progress: Math.max(0, Math.min(100, progress)) }));
    },
  }), [sliderWidth]);

  const updateGoalForm = (field, value) => {
    setGoalForm((current) => ({ ...current, [field]: value }));
    setGoalFormError('');
  };

  const addOwnerOption = (name) => {
    const newOwner = name.trim();
    if (!newOwner) return;

    setOwnerOptions((current) => (
      current.some((owner) => owner.toLowerCase() === newOwner.toLowerCase())
        ? current
        : [newOwner, ...current]
    ));
    updateGoalForm('owner', newOwner);
  };

  const closeCreateGoal = () => {
    setCreateModalVisible(false);
    setGoalForm(initialGoalForm);
    setGoalFormError('');
  };

  const createGoal = () => {
    const title = goalForm.title.trim();
    if (!title) {
      setGoalFormError('Goal title is required.');
      return;
    }

    const newGoal = {
      id: `goal-${Date.now()}-${goalIdSequence.current++}`,
      name: title,
      status: goalForm.status,
      progress: goalForm.progress,
      timePeriod: goalForm.timePeriod,
      team: goalForm.team,
      owner: goalForm.owner,
      privacy: goalForm.privacy,
    };
    setGoals((current) => [newGoal, ...current]);
    if (newGoal.status === 'Completed') setShowCompletedGoals(true);
    closeCreateGoal();
  };

  const toggleGoalSelection = (goalId) => {
    setSelectedGoalIds((current) => {
      const next = new Set(current);
      if (next.has(goalId)) next.delete(goalId);
      else next.add(goalId);
      return next;
    });
  };

  const deleteSelectedGoals = () => {
    setGoals((current) => current.filter((goal) => !selectedGoalIds.has(goal.id)));
    setSelectedGoalIds(new Set());
    setDeleteConfirmVisible(false);
  };

  const exportGoals = async (format) => {
    const fileName = `goals-${new Date().toISOString().slice(0, 10)}.${format === 'excel' ? 'xls' : 'csv'}`;
    const rows = visibleGoals.map((goal) => [
      goal.name,
      goal.status,
      goal.progress,
      goal.timePeriod || 'Q1 FY26',
      goal.team,
      goal.owner,
    ]);
    const content = format === 'excel'
      ? createExcelXml(rows)
      : `\uFEFF${[exportColumns, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\r\n')}`;
    const mimeType = format === 'excel'
      ? 'application/vnd.ms-excel'
      : 'text/csv;charset=utf-8';

    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
      } else {
        if (!FileSystem.cacheDirectory) {
          throw new Error('The device does not have a writable cache directory.');
        }
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
        await FileSystem.writeAsStringAsync(fileUri, content, { encoding: 'utf8' });
        if (!await Sharing.isAvailableAsync()) {
          throw new Error('File sharing is not available on this device.');
        }
        await Sharing.shareAsync(fileUri, {
          dialogTitle: `Export Goals as ${format === 'excel' ? 'Excel' : 'CSV'}`,
          mimeType,
        });
      }
    } catch (error) {
      Alert.alert(
        'Export failed',
        error instanceof Error ? error.message : 'Unable to export goals.',
      );
    } finally {
      setOptionsMenuVisible(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nexus home"
          onPress={() => router.replace('/dashboard')}
          style={styles.brand}
        >
          <Text style={styles.brandMark}>N</Text>
          <Text style={styles.brandName}>Nexus</Text>
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable accessibilityRole="button" accessibilityLabel="Search" style={styles.headerButton}>
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={19} tintColor="#F4F5FA" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.headerButton}>
            <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={19} tintColor="#F4F5FA" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={menuVisible ? 'Close menu' : 'Open menu'}
            accessibilityState={{ expanded: menuVisible }}
            onPress={() => setMenuVisible((visible) => !visible)}
            style={styles.headerButton}
          >
            <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={21} tintColor="#F4F5FA" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.panel}>
          <View style={styles.titleRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={handleBack}
              style={styles.backButton}
            >
              <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={18} tintColor="#F4F5FA" />
            </Pressable>
            <Text style={styles.title}>{activeTabLabel}</Text>
            <View style={styles.titleSpacer} />
            <View style={styles.assistanceButton}>
              <Text style={styles.assistanceText}>Need Assistance</Text>
            </View>
          </View>

          <View style={styles.tabs}>
            {tabs.map((tab) => {
              const selected = tab.id === initialTab;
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

          <View style={styles.toolbar}>
            {selectedGoalIds.size ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete ${selectedGoalIds.size} selected goals`}
                onPress={() => setDeleteConfirmVisible(true)}
                style={({ pressed }) => [styles.deleteSelectedButton, pressed && styles.toolbarActionPressed]}
              >
                <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} size={14} tintColor="#FFFFFF" />
                <Text style={styles.deleteSelectedText}>Delete ({selectedGoalIds.size})</Text>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create goal"
                onPress={() => {
                  setSortMenuVisible(false);
                  setGroupMenuVisible(false);
                  setOptionsMenuVisible(false);
                  setCreateModalVisible(true);
                }}
                style={({ pressed }) => [styles.createButton, pressed && styles.toolbarActionPressed]}
              >
                <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor="#F4F5FA" />
                <Text style={styles.actionText}>Create goal</Text>
              </Pressable>
            )}
            <View style={styles.toolbarSpacer} />
            <View style={styles.sortControl}>
              <ToolbarAction
                icon="arrow.up.arrow.down"
                androidIcon="swap_vert"
                label="Sort"
                onPress={() => {
                  setGroupMenuVisible(false);
                  setOptionsMenuVisible(false);
                  setSortMenuVisible((visible) => !visible);
                }}
                expanded={sortMenuVisible}
              />
              {sortMenuVisible ? (
                <View style={styles.sortMenu}>
                  <Text style={styles.sortMenuTitle}>SORT BY</Text>
                  {sortOptions.map((option) => {
                    const selected = sortBy === option.id;
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => {
                          setSortBy(option.id);
                          setSortMenuVisible(false);
                        }}
                        style={[styles.sortOption, selected && styles.sortOptionSelected]}
                      >
                        <Text style={[styles.sortOptionText, selected && styles.sortOptionTextSelected]}>
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
            <View style={styles.dropdownAnchor}>
              <ToolbarAction
                icon="rectangle.3.group"
                androidIcon="view_column"
                label="Group"
                onPress={() => {
                  setSortMenuVisible(false);
                  setOptionsMenuVisible(false);
                  setGroupMenuVisible((visible) => !visible);
                }}
                expanded={groupMenuVisible}
              />
              {groupMenuVisible ? (
                <View style={[styles.sortMenu, styles.groupMenu]}>
                  <Text style={styles.sortMenuTitle}>Group BY</Text>
                  {groupOptions.map((option) => {
                    const selected = groupBy === option;
                    return (
                      <Pressable
                        key={option}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        onPress={() => {
                          setGroupBy(option);
                          setGroupMenuVisible(false);
                        }}
                        style={styles.sortOption}
                      >
                        <Text style={[styles.sortOptionText, selected && styles.sortOptionTextSelected]}>
                          {option}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
            <View style={styles.dropdownAnchor}>
              <ToolbarAction
                icon="slider.horizontal.3"
                androidIcon="tune"
                label="Option"
                onPress={() => {
                  setSortMenuVisible(false);
                  setGroupMenuVisible(false);
                  setOptionsMenuVisible((visible) => !visible);
                }}
                expanded={optionsMenuVisible}
              />
              {optionsMenuVisible ? (
                <View style={[styles.sortMenu, styles.optionsMenu]}>
                  <Text style={styles.sortMenuTitle}>View Option</Text>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel="Show Completed Goals"
                    accessibilityState={{ checked: showCompletedGoals }}
                    onPress={() => setShowCompletedGoals((visible) => !visible)}
                    style={styles.completedOption}
                  >
                    <Text style={styles.sortOptionText}>Show Completed Goals</Text>
                    <View style={[styles.optionCheckbox, showCompletedGoals && styles.optionCheckboxChecked]}>
                      {showCompletedGoals ? (
                        <SymbolView
                          name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                          size={10}
                          tintColor="#FFFFFF"
                        />
                      ) : null}
                    </View>
                  </Pressable>
                  <Text style={styles.sortMenuTitle}>Export Goals</Text>
                  <Pressable onPress={() => exportGoals('csv')} style={styles.sortOption}>
                    <Text style={styles.sortOptionText}>Export CSV</Text>
                  </Pressable>
                  <Pressable onPress={() => exportGoals('excel')} style={styles.sortOption}>
                    <Text style={styles.sortOptionText}>Export Excel</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              <View style={styles.tableHeader}>
                <Text style={[styles.headerCell, styles.nameColumn]}>Name</Text>
                <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
                <Text style={[styles.headerCell, styles.progressColumn]}>Progress</Text>
                <Text style={[styles.headerCell, styles.timePeriodColumn]}>Time Period</Text>
                <Text style={[styles.headerCell, styles.accountableTeamColumn]}>Accountable team</Text>
                <Text style={[styles.headerCell, styles.ownerColumn]}>Owner</Text>
              </View>
              {groupedGoals.map((group) => (
                <View key={group.name || 'all-goals'}>
                  {groupBy !== 'None' ? (
                    <View style={styles.groupHeader}>
                      <Text style={styles.groupHeaderText}>{group.name}</Text>
                    </View>
                  ) : null}
                  {group.goals.map((goal) => (
                    <View key={goal.id} style={styles.tableRow}>
                      <View style={[styles.nameCell, styles.nameColumn]}>
                        <Pressable
                          accessibilityRole="checkbox"
                          accessibilityLabel={`Select ${goal.name}`}
                          accessibilityState={{ checked: selectedGoalIds.has(goal.id) }}
                          onPress={() => toggleGoalSelection(goal.id)}
                          style={styles.checkboxButton}
                        >
                          <View style={[
                            styles.checkbox,
                            selectedGoalIds.has(goal.id) && styles.checkboxSelected,
                          ]}
                          >
                            {selectedGoalIds.has(goal.id) ? (
                              <SymbolView
                                name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                                size={11}
                                tintColor="#FFFFFF"
                              />
                            ) : null}
                          </View>
                        </Pressable>
                        <Text style={styles.nameText}>{goal.name}</Text>
                      </View>
                      <View style={[styles.statusCell, styles.statusColumn]}>
                        <Text style={[
                          styles.statusText,
                          goal.status === 'Completed' && styles.completedStatusText,
                          goal.status === 'At risk' && styles.atRiskStatusText,
                        ]}
                        >
                          {goal.status}
                        </Text>
                      </View>
                      <View style={[styles.progressCell, styles.progressColumn]}>
                        <View style={styles.progressTrack}>
                          <View style={[styles.progressFill, { width: `${goal.progress}%` }]} />
                        </View>
                      </View>
                      <Text style={[styles.tableValueCell, styles.timePeriodColumn]}>
                        {goal.timePeriod || 'Q1 FY26'}
                      </Text>
                      <Text style={[styles.tableValueCell, styles.accountableTeamColumn]}>{goal.team}</Text>
                      <Text style={[styles.tableValueCell, styles.ownerColumn]}>{goal.owner}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      <MenuDrawer
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onNavigate={navigate}
      />

      <Modal
        visible={createModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeCreateGoal}
      >
        <View style={styles.createModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close create goal dialog"
            onPress={closeCreateGoal}
            style={styles.createModalBackdrop}
          />
          <View style={styles.createDialog}>
            <View style={styles.createDialogHeader}>
              <Text style={styles.createDialogTitle}>Create Goal</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={closeCreateGoal}
                style={styles.closeDialogButton}
              >
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={18} tintColor="#F4F5FA" />
              </Pressable>
            </View>

            <ScrollView
              style={styles.createFormScroll}
              contentContainerStyle={styles.createForm}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formField}>
                <Text style={styles.formLabel}>
                  Goal title<Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  accessibilityLabel="Goal title"
                  value={goalForm.title}
                  onChangeText={(value) => updateGoalForm('title', value)}
                  placeholder="e.g. Launch new initiative"
                  placeholderTextColor="#85858C"
                  style={styles.formInput}
                  maxLength={120}
                />
                {goalFormError ? <Text style={styles.formError}>{goalFormError}</Text> : null}
              </View>

              <View style={styles.formRow}>
                <GoalSelectField
                  label="Owner"
                  value={goalForm.owner}
                  options={ownerOptions}
                  onChange={(value) => updateGoalForm('owner', value)}
                  allowCustom
                  onAddOption={addOwnerOption}
                />
                <GoalSelectField
                  label="Time period"
                  value={goalForm.timePeriod}
                  options={goalFormOptions.timePeriod}
                  onChange={(value) => updateGoalForm('timePeriod', value)}
                />
              </View>

              <View style={styles.formRow}>
                <GoalSelectField
                  label="Accountable team"
                  value={goalForm.team}
                  options={goalFormOptions.team}
                  onChange={(value) => updateGoalForm('team', value)}
                />
                <GoalSelectField
                  label="Initial status"
                  value={goalForm.status}
                  options={goalFormOptions.status}
                  onChange={(value) => updateGoalForm('status', value)}
                />
              </View>

              <View style={styles.progressFormField}>
                <View style={styles.progressFormLabelRow}>
                  <Text style={styles.formLabel}>Starting Progress</Text>
                  <Text style={styles.progressPercentage}>{goalForm.progress}%</Text>
                </View>
                <View
                  accessibilityRole="adjustable"
                  accessibilityLabel="Starting Progress"
                  accessibilityValue={{ min: 0, max: 100, now: goalForm.progress }}
                  accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
                  onAccessibilityAction={({ nativeEvent }) => {
                    const delta = nativeEvent.actionName === 'increment' ? 10 : -10;
                    updateGoalForm('progress', Math.max(0, Math.min(100, goalForm.progress + delta)));
                  }}
                  onLayout={(event) => {
                    setSliderWidth(event.nativeEvent.layout.width);
                  }}
                  style={styles.progressSlider}
                  {...sliderPanResponder.panHandlers}
                >
                  <View style={styles.progressSliderTrack}>
                    <View style={[styles.progressSliderFill, { width: `${goalForm.progress}%` }]} />
                  </View>
                  <View style={[styles.progressSliderThumb, { left: `${goalForm.progress}%` }]} />
                </View>
              </View>

              <View style={styles.privacyFormField}>
                <Text style={styles.formLabel}>Privacy</Text>
                {[
                  {
                    id: 'Public to workspace',
                    title: 'Public to workspace',
                    description: 'Anyone in your workspace can view this goal',
                  },
                  {
                    id: 'Private to members',
                    title: 'Private to members',
                    description: 'Only invited members can view this goal',
                  },
                ].map((option) => {
                  const selected = goalForm.privacy === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => updateGoalForm('privacy', option.id)}
                      style={[styles.privacyOption, selected && styles.privacyOptionSelected]}
                    >
                      <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                        {selected ? <View style={styles.radioInner} /> : null}
                      </View>
                      <View style={styles.privacyOptionText}>
                        <Text style={styles.privacyOptionTitle}>{option.title}</Text>
                        <Text style={styles.privacyOptionDescription}>{option.description}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.createDialogFooter}>
              <Pressable
                accessibilityRole="button"
                onPress={closeCreateGoal}
                style={styles.cancelCreateButton}
              >
                <Text style={styles.cancelCreateText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={createGoal}
                style={styles.confirmCreateButton}
              >
                <Text style={styles.confirmCreateText}>Create Goal</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={deleteConfirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteConfirmVisible(false)}
      >
        <View style={styles.createModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel delete"
            onPress={() => setDeleteConfirmVisible(false)}
            style={styles.createModalBackdrop}
          />
          <View style={styles.deleteConfirmDialog}>
            <Text style={styles.createDialogTitle}>Delete selected goals?</Text>
            <Text style={styles.deleteConfirmMessage}>
              This action cannot be undone.
            </Text>
            <View style={styles.deleteConfirmActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDeleteConfirmVisible(false)}
                style={styles.cancelCreateButton}
              >
                <Text style={styles.cancelCreateText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={deleteSelectedGoals}
                style={styles.confirmDeleteButton}
              >
                <Text style={styles.confirmCreateText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function GoalSelectField({ label, value, options, onChange, allowCustom = false, onAddOption }) {
  const [expanded, setExpanded] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const normalizedSearch = searchValue.trim().toLowerCase();
  const filteredOptions = allowCustom && normalizedSearch
    ? options.filter((option) => option.toLowerCase().includes(normalizedSearch))
    : options;
  const canAddOption = allowCustom
    && normalizedSearch.length > 0
    && !options.some((option) => option.toLowerCase() === normalizedSearch);

  return (
    <View style={styles.formField}>
      <Text style={styles.formLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        accessibilityState={{ expanded }}
        onPress={() => {
          setSearchValue('');
          setExpanded((open) => !open);
        }}
        style={styles.formSelect}
      >
        <Text numberOfLines={1} style={styles.formSelectText}>{value}</Text>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
          size={15}
          tintColor="#F4F5FA"
        />
      </Pressable>
      {expanded ? (
        <ScrollView style={styles.formSelectOptions} nestedScrollEnabled keyboardShouldPersistTaps="handled">
          {allowCustom ? (
            <TextInput
              accessibilityLabel="Search or add owner"
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="Search or add owner"
              placeholderTextColor="#85858C"
              style={styles.ownerSearchInput}
            />
          ) : null}
          {filteredOptions.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              onPress={() => {
                onChange(option);
                setSearchValue('');
                setExpanded(false);
              }}
              style={styles.formSelectOption}
            >
              <Text style={styles.formSelectOptionText}>{option}</Text>
            </Pressable>
          ))}
          {canAddOption ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add owner ${searchValue.trim()}`}
              onPress={() => {
                onAddOption(searchValue);
                setSearchValue('');
                setExpanded(false);
              }}
              style={styles.addOwnerOption}
            >
              <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor="#8094FF" />
              <Text style={styles.addOwnerOptionText}>Add “{searchValue.trim()}”</Text>
            </Pressable>
          ) : null}
          {allowCustom && filteredOptions.length === 0 && !canAddOption ? (
            <Text style={styles.noOwnerResults}>No owners found</Text>
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
}

function escapeCsv(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (character) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  }[character]));
}

function createExcelXml(rows) {
  const tableRows = [exportColumns, ...rows].map((row) => (
    `<Row>${row.map((value, index) => {
      const type = row === exportColumns || index !== 2 ? 'String' : 'Number';
      return `<Cell><Data ss:Type="${type}">${escapeXml(value)}</Data></Cell>`;
    }).join('')}</Row>`
  )).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Goals"><Table>${tableRows}</Table></Worksheet>
</Workbook>`;
}

function ToolbarAction({ icon, androidIcon, label, onPress, expanded }) {
  const content = (
    <>
      <SymbolView name={{ ios: icon, android: androidIcon, web: androidIcon }} size={12} tintColor="#E1E2E8" />
      <Text style={styles.actionText}>{label}</Text>
    </>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={({ pressed }) => [styles.toolbarAction, pressed && styles.toolbarActionPressed]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View style={styles.toolbarAction}>
      {content}
    </View>
  );
}
