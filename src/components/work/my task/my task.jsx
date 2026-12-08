import AsyncStorage from '@react-native-async-storage/async-storage';
import MenuDrawer from '@/components/menu/menu';
import { StatusBar } from 'expo-status-bar';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Share, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NexusLogo from '@/components/nexus-logo';
import { clearAuthToken } from '@/services/auth';
import { styles } from './my task.js';

const taskTabs = ['Backlog', 'Kanban', 'Active Sprint', 'All Sprints'];
const taskStatuses = ['Ready to start', 'In Progress', 'In Review', 'Done'];
const taskTypes = ['Frontend', 'Backend', 'Feature', 'Bug', 'Quality'];
const badgePalette = [
  '#0073EA',
  '#00C875',
  '#FFAB40',
  '#E2445C',
  '#A25DDC',
  '#00C2E0',
  '#FF5FA2',
  '#579BFC',
  '#784BD1',
  '#20D997',
];
const initialStatusColors = {
  'Ready to start': '#0073EA',
  'In Progress': '#FFAB40',
  'In Review': '#A25DDC',
  Done: '#00C875',
};
const initialTypeColors = {
  Frontend: '#579BFC',
  Backend: '#784BD1',
  Feature: '#20D997',
  Bug: '#E2445C',
  Quality: '#00C2E0',
};

function Icon({ name, androidName, size = 18, color = '#D7D9E2' }) {
  return (
    <SymbolView
      name={{ ios: name, android: androidName, web: androidName }}
      size={size}
      tintColor={color}
    />
  );
}

function ToolbarButton({
  icon,
  androidIcon,
  label,
  style,
  onPress,
  accessibilityLabel,
  accessibilityState,
  iconColor = '#AEB3C5',
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      onPress={onPress}
      style={[styles.toolbarButton, style]}
    >
      <Icon name={icon} androidName={androidIcon} size={14} color={iconColor} />
      {label ? <Text style={styles.toolbarButtonText}>{label}</Text> : null}
    </Pressable>
  );
}

function FilterOption({ label, selected, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.filterOption, selected && styles.filterOptionSelected]}
    >
      <Text style={[styles.filterOptionText, selected && styles.filterOptionTextSelected]}>{label}</Text>
      {selected ? <Icon name="checkmark" androidName="check" size={16} color="#6FA8FF" /> : null}
    </Pressable>
  );
}

function BadgeColorRow({ label, color, onSelectColor, onOpenCustomColor }) {
  return (
    <View style={styles.badgeColorRow}>
      <View style={styles.badgeColorHeading}>
        <Text style={[styles.badgePreview, { backgroundColor: color }]}>{label}</Text>
        <Text style={styles.badgeHex}>{color.toUpperCase()}</Text>
      </View>
      <View style={styles.colorSwatches}>
        {badgePalette.map((paletteColor) => (
          <Pressable
            key={paletteColor}
            accessibilityRole="button"
            accessibilityLabel={`${label} color ${paletteColor}`}
            accessibilityState={{ selected: color.toUpperCase() === paletteColor }}
            onPress={() => onSelectColor(paletteColor)}
            style={[styles.colorSwatch, color.toUpperCase() === paletteColor && styles.colorSwatchSelected]}
          >
            <View style={[styles.colorDot, { backgroundColor: paletteColor }]} />
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Choose custom color for ${label}`}
          onPress={onOpenCustomColor}
          style={styles.customColorButton}
        >
          <Icon name="paintpalette" androidName="palette" size={16} color="#AEB3C5" />
        </Pressable>
      </View>
    </View>
  );
}

export default function MyTask() {
  const router = useRouter();
  const { width: windowWidth } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState('Backlog');
  const [boardView, setBoardView] = useState('Table');
  const [backlogOpen, setBacklogOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [boardOptionsOpen, setBoardOptionsOpen] = useState(false);
  const [personPopoverOpen, setPersonPopoverOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState('All Persons');
  const [filterPopoverOpen, setFilterPopoverOpen] = useState(false);
  const [boardViewsOpen, setBoardViewsOpen] = useState(false);
  const [boardActionsOpen, setBoardActionsOpen] = useState(false);
  const [sortPopoverOpen, setSortPopoverOpen] = useState(false);
  const [sortBy, setSortBy] = useState('Status');
  const [boardViewAnchorX, setBoardViewAnchorX] = useState(0);
  const [toolbarMoreAnchorX, setToolbarMoreAnchorX] = useState(0);
  const [sortAnchorX, setSortAnchorX] = useState(0);
  const [badgePaletteMode, setBadgePaletteMode] = useState('status');
  const [allTasksSelected, setAllTasksSelected] = useState(true);
  const [statusColors, setStatusColors] = useState(initialStatusColors);
  const [typeColors, setTypeColors] = useState(initialTypeColors);
  const [customColorTarget, setCustomColorTarget] = useState(null);
  const [customColorDraft, setCustomColorDraft] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [statusDraft, setStatusDraft] = useState([]);
  const [typeDraft, setTypeDraft] = useState([]);
  const boardViewsWidth = Math.min(352, windowWidth - 24);
  const boardViewsLeft = Math.max(
    12,
    Math.min(boardViewAnchorX - boardViewsWidth - 48, windowWidth - boardViewsWidth - 12),
  );
  const selectionActionsWidth = Math.min(520, windowWidth - 24);
  const selectionActionsLeft = Math.max(
    12,
    Math.min(toolbarMoreAnchorX - 24, windowWidth - selectionActionsWidth - 12),
  );
  const sortPopoverLeft = Math.max(12, Math.min(sortAnchorX, windowWidth - 162));

  const toggleFilterPopover = () => {
    setBoardOptionsOpen(false);
    setPersonPopoverOpen(false);
    setBoardViewsOpen(false);
    setBoardActionsOpen(false);
    setSortPopoverOpen(false);
    if (filterPopoverOpen) {
      setFilterPopoverOpen(false);
      return;
    }
    setStatusDraft(selectedStatuses);
    setTypeDraft(selectedTypes);
    setFilterPopoverOpen(true);
  };

  const applyFilters = () => {
    setSelectedStatuses(statusDraft);
    setSelectedTypes(typeDraft);
    setFilterPopoverOpen(false);
  };

  const toggleBoardViews = () => {
    setBoardOptionsOpen(false);
    setPersonPopoverOpen(false);
    setFilterPopoverOpen(false);
    setBoardActionsOpen(false);
    setSortPopoverOpen(false);
    setBoardViewsOpen((open) => !open);
  };

  const toggleBoardActions = () => {
    setBoardOptionsOpen(false);
    setPersonPopoverOpen(false);
    setFilterPopoverOpen(false);
    setBoardViewsOpen(false);
    setSortPopoverOpen(false);
    setBoardActionsOpen((open) => !open);
  };

  const toggleSortPopover = () => {
    setBoardOptionsOpen(false);
    setPersonPopoverOpen(false);
    setFilterPopoverOpen(false);
    setBoardViewsOpen(false);
    setBoardActionsOpen(false);
    setSortPopoverOpen((open) => !open);
  };

  const updateBadgeColor = (mode, label, color) => {
    const setColors = mode === 'status' ? setStatusColors : setTypeColors;
    setColors((current) => ({ ...current, [label]: color }));
  };

  const openCustomColor = (mode, label) => {
    const colors = mode === 'status' ? statusColors : typeColors;
    setCustomColorTarget({ mode, label });
    setCustomColorDraft(colors[label]);
  };

  const applyCustomColor = () => {
    if (!customColorTarget) return;
    if (!/^#[0-9A-Fa-f]{6}$/.test(customColorDraft)) {
      Alert.alert('Invalid color', 'Enter a hex color such as #579BFC.');
      return;
    }
    updateBadgeColor(customColorTarget.mode, customColorTarget.label, customColorDraft.toUpperCase());
    setCustomColorTarget(null);
  };

  const toggleSearch = () => {
    if (searchOpen) setSearchQuery('');
    setSearchOpen((open) => !open);
    setMenuVisible(false);
    setBoardOptionsOpen(false);
    setPersonPopoverOpen(false);
    setFilterPopoverOpen(false);
    setBoardViewsOpen(false);
    setBoardActionsOpen(false);
    setSortPopoverOpen(false);
  };

  const navigateBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/dashboard');
  };

  const navigate = (destination) => {
    if (destination === 'work/tasks') return true;
    if (destination === 'work/home') {
      router.replace('/dashboard');
      return true;
    }
    if (destination === 'knowledge') {
      router.push('/knowledge/all-meetings');
      return true;
    }
    if (
      destination === 'tracker/reporting'
      || destination === 'tracker/resourcing'
      || destination === 'goals/my-goals'
      || destination === 'goals/team-goals'
      || destination === 'goals/strategy-map'
      || destination === 'people'
      || destination.startsWith('people?tab=')
      || destination === 'profile'
      || destination === 'setting'
      || destination.startsWith('knowledge/')
    ) {
      router.push(destination === 'setting' ? '/general-settings' : `/${destination}`);
      return true;
    }
    return false;
  };

  const logout = async () => {
    try {
      await clearAuthToken();
      await AsyncStorage.removeItem('nexus.keepLoggedIn');
      router.replace('/');
    } catch (error) {
      Alert.alert(
        'Could not log out',
        error instanceof Error ? error.message : 'Unable to log out.',
      );
    }
  };

  const exportBoard = async () => {
    const columns = ['Task', 'Owner', 'Status', 'Type', 'Task ID', 'Estimated SP', 'Epic'];
    const content = `\uFEFF${columns.join(',')}`;
    const fileName = `nexus-task-board-${new Date().toISOString().slice(0, 10)}.csv`;

    try {
      if (Platform.OS === 'web') {
        const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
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
          dialogTitle: 'Export Board as CSV',
          mimeType: 'text/csv',
        });
      }
      setBoardOptionsOpen(false);
    } catch (error) {
      Alert.alert(
        'Export failed',
        error instanceof Error ? error.message : 'Unable to export the task board.',
      );
    }
  };

  const shareBoardLink = async () => {
    const boardLink = Platform.OS === 'web'
      ? `${window.location.origin}/work/my-task`
      : 'nexusmobileapp://work/my-task';

    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(boardLink);
        Alert.alert('Link copied', 'The task board link has been copied.');
      } else {
        await Share.share({
          title: 'Invite to Nexus Tasks',
          message: `Join my Nexus task board: ${boardLink}`,
        });
      }
      setBoardOptionsOpen(false);
    } catch (error) {
      Alert.alert(
        'Could not share board',
        error instanceof Error ? error.message : 'Unable to share the task board link.',
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.page}>
        <View style={styles.appHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Nexus home"
            onPress={() => router.replace('/dashboard')}
            style={styles.brand}
          >
            <NexusLogo size={30} />
            <Text style={styles.brandName}>Nexus</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={searchOpen ? 'Close search' : 'Search'}
              accessibilityState={{ expanded: searchOpen }}
              onPress={toggleSearch}
              style={styles.headerIcon}
            >
              <Icon name="magnifyingglass" androidName="search" size={20} />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.headerIcon}>
              <Icon name="bell" androidName="notifications_none" size={20} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuVisible ? 'Close menu' : 'Open menu'}
              accessibilityState={{ expanded: menuVisible }}
              onPress={() => {
                setMenuVisible((visible) => !visible);
                setSearchOpen(false);
                setSearchQuery('');
                setBoardOptionsOpen(false);
                setPersonPopoverOpen(false);
                setFilterPopoverOpen(false);
                setBoardViewsOpen(false);
                setBoardActionsOpen(false);
                setSortPopoverOpen(false);
              }}
              style={styles.headerIcon}
            >
              <Icon name="line.3.horizontal" androidName="menu" size={21} />
            </Pressable>
          </View>
        </View>

        <View style={styles.titleBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={navigateBack}
            style={styles.titleBack}
          >
            <Icon name="chevron.left" androidName="arrow_back" size={20} color="#FFFFFF" />
            <Text style={styles.pageTitle}>Tasks</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More task options"
            accessibilityState={{ expanded: boardOptionsOpen }}
            onPress={() => {
              setFilterPopoverOpen(false);
              setPersonPopoverOpen(false);
              setBoardViewsOpen(false);
              setBoardActionsOpen(false);
              setSortPopoverOpen(false);
              setBoardOptionsOpen((open) => !open);
            }}
            style={[styles.moreButton, boardOptionsOpen && styles.moreButtonActive]}
          >
            <Icon
              name="ellipsis"
              androidName="more_horiz"
              size={19}
              color={boardOptionsOpen ? '#FFFFFF' : '#AEB3C5'}
            />
          </Pressable>
        </View>

        {boardOptionsOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close board options"
              onPress={() => setBoardOptionsOpen(false)}
              style={styles.boardOptionsBackdrop}
            />
            <View style={styles.boardOptionsMenu}>
              <Text style={styles.boardOptionsTitle}>BOARD OPTIONS</Text>
              <Pressable accessibilityRole="button" onPress={exportBoard} style={styles.boardOptionRow}>
                <Icon name="square.and.arrow.up" androidName="file_upload" size={16} color="#89909F" />
                <Text style={styles.boardOptionText}>Export Board as CSV</Text>
              </Pressable>
              <View style={styles.boardOptionDivider} />
              <View style={styles.boardInviteRow}>
                <Pressable accessibilityRole="button" onPress={shareBoardLink} style={styles.boardInviteButton}>
                  <Text style={styles.boardInviteText}>Invite</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Copy or share board link"
                  onPress={shareBoardLink}
                  style={styles.boardLinkButton}
                >
                  <Icon name="link" androidName="link" size={15} color="#AEB3C5" />
                </Pressable>
              </View>
              <View style={styles.boardOptionDivider} />
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setActiveTab('Active Sprint');
                  setBacklogOpen(true);
                  setBoardOptionsOpen(false);
                }}
                style={styles.boardOptionRow}
              >
                <Icon name="arrow.triangle.2.circlepath" androidName="autorenew" size={16} color="#89909F" />
                <Text style={styles.boardOptionText}>Sprints overview</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        <View style={styles.tabsBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {taskTabs.map((tab) => (
              <Pressable
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: activeTab === tab }}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, activeTab === tab && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View
            style={styles.boardViewAnchor}
            onLayout={({ nativeEvent }) => setBoardViewAnchorX(nativeEvent.layout.x)}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open board views"
              accessibilityState={{ expanded: boardViewsOpen }}
              onPress={toggleBoardViews}
              style={styles.addTabButton}
            >
              <Icon name="plus" androidName="add" size={18} color="#AEB3C5" />
            </Pressable>
          </View>
        </View>

        {boardViewsOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close board views"
              onPress={() => setBoardViewsOpen(false)}
              style={styles.boardViewsBackdrop}
            />
            <View style={[styles.boardViewsPopover, { left: boardViewsLeft, width: boardViewsWidth }]}>
              <View style={styles.boardViewsTitleRow}>
                <Text style={styles.boardViewsTitle}>Board views</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="About board views"
                  onPress={() => Alert.alert('Board views', 'Choose how the task board is displayed.')}
                >
                  <Icon name="info.circle" androidName="info_outline" size={17} color="#8790A8" />
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: boardView === 'Table' }}
                onPress={() => {
                  setBoardView('Table');
                  setActiveTab('Backlog');
                  setBoardViewsOpen(false);
                }}
                style={styles.boardViewOption}
              >
                <Icon name="tablecells" androidName="table_chart" size={18} color="#AEB3C5" />
                <Text style={styles.boardViewOptionText}>Table</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        <View style={styles.toolbar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolbarContent}>
            <View style={styles.projectSelector}>
              <Text style={styles.projectKey}>KEY</Text>
              <Text style={styles.projectCode}>LUX</Text>
              <Text style={styles.projectName}>Next #1</Text>
            </View>
            <ToolbarButton
              icon="magnifyingglass"
              androidIcon="search"
              label={searchOpen ? '' : 'Search'}
              style={styles.searchButton}
              onPress={toggleSearch}
            />
            {searchOpen ? (
              <TextInput
                accessibilityLabel="Search tasks"
                autoFocus
                onChangeText={setSearchQuery}
                placeholder="Search"
                placeholderTextColor="#AEB3C5"
                style={styles.searchInput}
                value={searchQuery}
              />
            ) : null}
            <ToolbarButton
              icon="person.crop.circle"
              androidIcon="person_outline"
              label="Person"
              style={[styles.personButton, personPopoverOpen && styles.toolbarButtonActive]}
              accessibilityLabel="Filter by person"
              accessibilityState={{ expanded: personPopoverOpen }}
              onPress={() => {
                setBoardOptionsOpen(false);
                setFilterPopoverOpen(false);
                setBoardViewsOpen(false);
                setBoardActionsOpen(false);
                setSortPopoverOpen(false);
                setPersonPopoverOpen((open) => !open);
              }}
            />
            <ToolbarButton
              icon="line.3.horizontal.decrease"
              androidIcon="filter_list"
              label="Filter"
              style={[
                styles.filterButton,
                (filterPopoverOpen || selectedStatuses.length > 0 || selectedTypes.length > 0)
                  && styles.toolbarButtonActive,
              ]}
              accessibilityLabel="Filter tasks"
              accessibilityState={{ expanded: filterPopoverOpen }}
              iconColor={filterPopoverOpen || selectedStatuses.length > 0 || selectedTypes.length > 0 ? '#FFFFFF' : '#AEB3C5'}
              onPress={toggleFilterPopover}
            />
            {activeTab === 'Kanban' ? (
              <View
                style={styles.sortAnchor}
                onLayout={({ nativeEvent }) => setSortAnchorX(nativeEvent.layout.x + 16)}
              >
                <ToolbarButton
                  icon="arrow.up.arrow.down"
                  androidIcon="swap_vert"
                  label="Sort"
                  accessibilityLabel="Sort tasks"
                  accessibilityState={{ expanded: sortPopoverOpen }}
                  onPress={toggleSortPopover}
                />
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Selection and badge color options"
              accessibilityState={{ expanded: boardActionsOpen }}
              onPress={toggleBoardActions}
              onLayout={({ nativeEvent }) => setToolbarMoreAnchorX(nativeEvent.layout.x + 16)}
              style={[styles.filterMore, boardActionsOpen && styles.toolbarButtonActive]}
            >
              <Icon name="ellipsis" androidName="more_horiz" size={18} color="#AEB3C5" />
            </Pressable>
          </ScrollView>
        </View>

        {personPopoverOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close person filter"
              onPress={() => setPersonPopoverOpen(false)}
              style={styles.filterPopoverBackdrop}
            />
            <View style={styles.personPopover}>
              <Text style={styles.popoverTitle}>FILTER BY PERSON</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: selectedPerson === 'All Persons' }}
                onPress={() => setSelectedPerson('All Persons')}
                style={styles.personSelectedRow}
              >
                <Text style={styles.filterOptionTextSelected}>{selectedPerson}</Text>
                <Icon name="checkmark" androidName="check" size={16} color="#6FA8FF" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: selectedPerson === 'All Persons' }}
                onPress={() => {
                  setSelectedPerson('All Persons');
                  setPersonPopoverOpen(false);
                }}
                style={styles.personOption}
              >
                <Text style={styles.personOptionText}>All Persons</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {filterPopoverOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close task filters"
              onPress={() => setFilterPopoverOpen(false)}
              style={styles.filterPopoverBackdrop}
            />
            <View style={styles.filterPopover}>
              <ScrollView style={styles.filterPopoverBody} showsVerticalScrollIndicator={false}>
                <Text style={styles.filterGroupTitle}>FILTER BY STATUS</Text>
                <FilterOption
                  label="All Statuses"
                  selected={statusDraft.length === 0}
                  onPress={() => setStatusDraft([])}
                />
                {taskStatuses.map((status) => (
                  <FilterOption
                    key={status}
                    label={status}
                    selected={statusDraft.includes(status)}
                    onPress={() => setStatusDraft((current) => (
                      current.includes(status)
                        ? current.filter((value) => value !== status)
                        : [...current, status]
                    ))}
                  />
                ))}
                <Text style={styles.filterGroupTitle}>FILTER BY TYPE</Text>
                <FilterOption
                  label="All Types"
                  selected={typeDraft.length === 0}
                  onPress={() => setTypeDraft([])}
                />
                {taskTypes.map((type) => (
                  <FilterOption
                    key={type}
                    label={type}
                    selected={typeDraft.includes(type)}
                    onPress={() => setTypeDraft((current) => (
                      current.includes(type)
                        ? current.filter((value) => value !== type)
                        : [...current, type]
                    ))}
                  />
                ))}
              </ScrollView>
              <Pressable accessibilityRole="button" onPress={applyFilters} style={styles.applyFiltersButton}>
                <Text style={styles.applyFiltersText}>Apply Filters</Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {sortPopoverOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close sort options"
              onPress={() => setSortPopoverOpen(false)}
              style={styles.sortPopoverBackdrop}
            />
            <View style={[styles.sortPopover, { left: sortPopoverLeft }]}>
              <Text style={styles.sortPopoverTitle}>SORT BY</Text>
              {['Task name', 'Owner', 'Status', 'Estimated SP'].map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sortBy === option }}
                  onPress={() => {
                    setSortBy(option);
                    setSortPopoverOpen(false);
                  }}
                  style={[styles.sortOption, sortBy === option && styles.sortOptionSelected]}
                >
                  <Text style={[styles.sortOptionText, sortBy === option && styles.sortOptionTextSelected]}>
                    {option}
                  </Text>
                  {sortBy === option ? <Icon name="checkmark" androidName="check" size={14} color="#6FA8FF" /> : null}
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {boardActionsOpen ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close selection and badge colors"
              onPress={() => setBoardActionsOpen(false)}
              style={styles.boardActionsBackdrop}
            />
            <View
              style={[
                styles.boardActionsPopover,
                { left: selectionActionsLeft, width: selectionActionsWidth },
              ]}
            >
              <ScrollView showsVerticalScrollIndicator>
                <Text style={styles.boardActionsSectionTitle}>SELECTION &amp; ACTIONS</Text>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel="Select all tasks"
                  accessibilityState={{ checked: allTasksSelected }}
                  onPress={() => setAllTasksSelected(true)}
                  style={styles.selectionActionRow}
                >
                  <View style={[styles.selectionCheckbox, allTasksSelected && styles.selectionCheckboxChecked]}>
                    {allTasksSelected ? <Icon name="checkmark" androidName="check" size={13} color="#FFFFFF" /> : null}
                  </View>
                  <Text style={styles.selectionActionText}>Select all tasks</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityLabel="Clear selection"
                  accessibilityState={{ checked: !allTasksSelected }}
                  onPress={() => setAllTasksSelected(false)}
                  style={styles.selectionActionRow}
                >
                  <View style={[styles.selectionCheckbox, !allTasksSelected && styles.selectionCheckboxChecked]}>
                    {!allTasksSelected ? <Icon name="checkmark" androidName="check" size={13} color="#FFFFFF" /> : null}
                  </View>
                  <Text style={styles.selectionActionText}>Clear selection</Text>
                </Pressable>

                <View style={styles.badgeColorsHeading}>
                  <Text style={styles.badgeColorsTitle}>BADGE COLORS</Text>
                  <Text style={styles.autoSyncLabel}>Auto-syncs across board</Text>
                </View>
                <View style={styles.badgeColorTabs}>
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: badgePaletteMode === 'status' }}
                    onPress={() => setBadgePaletteMode('status')}
                    style={[styles.badgeColorTab, badgePaletteMode === 'status' && styles.badgeColorTabSelected]}
                  >
                    <Text style={[styles.badgeColorTabText, badgePaletteMode === 'status' && styles.badgeColorTabTextSelected]}>
                      Status Colors
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="tab"
                    accessibilityState={{ selected: badgePaletteMode === 'type' }}
                    onPress={() => setBadgePaletteMode('type')}
                    style={[styles.badgeColorTab, badgePaletteMode === 'type' && styles.badgeColorTabSelected]}
                  >
                    <Text style={[styles.badgeColorTabText, badgePaletteMode === 'type' && styles.badgeColorTabTextSelected]}>
                      Type Colors
                    </Text>
                  </Pressable>
                </View>
                {(badgePaletteMode === 'status'
                  ? ['In Progress', 'Ready to start', 'In Review', 'Done']
                  : taskTypes
                ).map((label) => {
                  const colors = badgePaletteMode === 'status' ? statusColors : typeColors;
                  return (
                    <BadgeColorRow
                      key={label}
                      label={label}
                      color={colors[label]}
                      onSelectColor={(color) => updateBadgeColor(badgePaletteMode, label, color)}
                      onOpenCustomColor={() => openCustomColor(badgePaletteMode, label)}
                    />
                  );
                })}
              </ScrollView>
            </View>
          </>
        ) : null}

        <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
          {activeTab === 'Backlog' ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: backlogOpen }}
                onPress={() => setBacklogOpen((open) => !open)}
                style={styles.sectionHeading}
              >
                <Icon
                  name={backlogOpen ? 'chevron.down' : 'chevron.right'}
                  androidName={backlogOpen ? 'expand_more' : 'chevron_right'}
                  size={20}
                  color="#AEB3C5"
                />
                <Text style={styles.sectionTitle}>Backlog</Text>
              </Pressable>
              {backlogOpen && searchQuery.trim() ? (
                <Text style={styles.searchNoResults}>No tasks match your search.</Text>
              ) : null}
              {backlogOpen && !searchQuery.trim() ? (
                <ScrollView horizontal showsHorizontalScrollIndicator>
                  <View style={styles.backlogTable}>
                    <View style={styles.backlogHeaderRow}>
                      <Pressable
                        accessibilityRole="checkbox"
                        accessibilityLabel="Select all tasks"
                        accessibilityState={{ checked: allTasksSelected }}
                        onPress={() => setAllTasksSelected((selected) => !selected)}
                        style={[styles.backlogHeaderCell, styles.selectColumn]}
                      >
                        <View style={[styles.headerCheckbox, allTasksSelected && styles.headerCheckboxSelected]}>
                          {allTasksSelected ? <Icon name="checkmark" androidName="check" size={14} color="#171A2F" /> : null}
                        </View>
                      </Pressable>
                      <View style={[styles.backlogHeaderCell, styles.taskColumn, styles.taskHeaderCell]}>
                        <Text style={styles.backlogHeaderText}>Task</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.ownerColumn]}>
                        <Text style={styles.backlogHeaderText}>Owner</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.statusColumn]}>
                        <Text style={styles.backlogHeaderText}>Status</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.typeColumn]}>
                        <Text style={styles.backlogHeaderText}>Type</Text>
                        <Text style={styles.typePlus}>+</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.taskIdColumn]}>
                        <Text style={styles.backlogHeaderText}>Task ID</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.estimatedColumn]}>
                        <Text style={styles.backlogHeaderTextMuted}>Estimated SP</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Estimated story points information"
                          onPress={() => Alert.alert('Estimated SP', 'The total story points for tasks on this board.')}
                        >
                          <Icon name="info.circle" androidName="info_outline" size={16} color="#8790A8" />
                        </Pressable>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.epicColumn]}>
                        <Text style={styles.backlogHeaderTextMuted}>Epic</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Epic information"
                          onPress={() => Alert.alert('Epic', 'The epic associated with a task.')}
                        >
                          <Icon name="info.circle" androidName="info_outline" size={16} color="#8790A8" />
                        </Pressable>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.actionsColumn]}>
                        <Text style={styles.backlogHeaderText}>Actions</Text>
                      </View>
                      <View style={[styles.backlogHeaderCell, styles.addColumn]}>
                        <Text style={styles.headerAddPlus}>+</Text>
                      </View>
                    </View>
                    <View style={styles.backlogValuesRow}>
                      <View style={[styles.backlogValueCell, styles.selectColumn]} />
                      <View style={[styles.backlogValueCell, styles.taskColumn]} />
                      <View style={[styles.backlogValueCell, styles.ownerColumn]} />
                      <View style={[styles.backlogValueCell, styles.statusColumn]} />
                      <View style={[styles.backlogValueCell, styles.typeColumn]} />
                      <View style={[styles.backlogValueCell, styles.taskIdColumn]} />
                      <View style={[styles.backlogValueCell, styles.estimatedColumn, styles.storyPointsTotal]}>
                        <Text style={styles.storyPointsValue}>0 SP</Text>
                        <Text style={styles.storyPointsLabel}>sum</Text>
                      </View>
                      <View style={[styles.backlogValueCell, styles.epicColumn]} />
                      <View style={[styles.backlogValueCell, styles.actionsColumn]} />
                      <View style={[styles.backlogValueCell, styles.addColumn]} />
                    </View>
                  </View>
                </ScrollView>
              ) : null}
            </>
          ) : null}

          {activeTab === 'Kanban' ? (
            <>
              <View style={styles.kanbanSummary}>
                <View style={styles.summaryMetric}>
                  <Icon name="square.stack.3d.up" androidName="layers" size={19} color="#8790A8" />
                  <Text style={styles.summaryMetricLabel}>Total Tasks:</Text>
                  <Text style={styles.summaryMetricValue}>0</Text>
                </View>
                <View style={styles.summaryMetric}>
                  <Icon name="sparkles" androidName="auto_awesome" size={19} color="#8790A8" />
                  <Text style={styles.summaryMetricLabel}>Total Story Points:</Text>
                  <Text style={styles.summaryMetricValue}>0 SP</Text>
                </View>
                <View style={styles.summaryMetric}>
                  <Icon name="checkmark.circle" androidName="check_circle" size={19} color="#8790A8" />
                  <Text style={styles.summaryMetricLabel}>Completion:</Text>
                  <Text style={styles.summaryMetricValue}>0%</Text>
                </View>
                <View style={styles.summarySpacer} />
                <Pressable accessibilityRole="button" onPress={exportBoard} style={styles.exportBoardButton}>
                  <Icon name="square.and.arrow.down" androidName="file_download" size={17} color="#D7D9E2" />
                  <Text style={styles.exportBoardText}>Export Board</Text>
                </Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.kanbanBoard}>
                {taskStatuses.map((status) => (
                  <View key={status} style={styles.kanbanColumn}>
                    <View style={styles.kanbanColumnHeader}>
                      <View style={[styles.kanbanStatusDot, { backgroundColor: statusColors[status] }]} />
                      <Text style={styles.kanbanStatusTitle}>{status}</Text>
                      <Text style={styles.kanbanCount}>0</Text>
                    </View>
                    <View style={styles.kanbanEmptyState}>
                      <Text style={styles.kanbanEmptyTitle}>No tasks in this column</Text>
                      <Text style={styles.kanbanEmptySubtitle}>Drop a card here</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </>
          ) : null}

          {activeTab === 'Active Sprint' ? (
            <View style={styles.activeSprintContainer}>
              <View style={styles.activeSprintCard}>
                <View style={styles.activeSprintPill}>
                  <View style={styles.activeSprintDot} />
                  <Text style={styles.activeSprintPillText}>ACTIVE SPRINT ONLY</Text>
                </View>
                <View style={styles.sprintPlayIcon}>
                  <Icon name="play.fill" androidName="play_arrow" size={30} color="#FFFFFF" />
                </View>
                <Text style={styles.activeSprintTitle}>No Active Sprint In Progress</Text>
                <Text style={styles.activeSprintDescription}>
                  This view displays only currently active sprints. You don&apos;t have an active sprint running right now.
                  Head to the Backlog to pick tasks and start a sprint.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Start on a sprint from Backlog"
                  onPress={() => setActiveTab('Backlog')}
                  style={styles.startSprintLink}
                >
                  <Text style={styles.startSprintLinkText}>Start on a sprint.</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setActiveTab('Backlog')}
                  style={styles.backToBacklogButton}
                >
                  <Text style={styles.backToBacklogText}>Back to Backlog</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {activeTab === 'All Sprints' ? (
            <View style={styles.allSprintsCard}>
              <Text style={styles.allSprintsTitle}>No Sprints Created</Text>
              <Text style={styles.allSprintsDescription}>Create a sprint from the Backlog to see it here.</Text>
              <Pressable accessibilityRole="button" onPress={() => setActiveTab('Backlog')} style={styles.backToBacklogButton}>
                <Text style={styles.backToBacklogText}>Go to Backlog</Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>

        <Modal
          visible={Boolean(customColorTarget)}
          transparent
          animationType="fade"
          onRequestClose={() => setCustomColorTarget(null)}
        >
          <View style={styles.customColorBackdrop}>
            <View style={styles.customColorDialog}>
              <Text style={styles.customColorTitle}>Custom badge color</Text>
              <Text style={styles.customColorDescription}>Enter a 6-digit hex color code.</Text>
              <View style={styles.customColorInputRow}>
                <View style={[styles.customColorPreview, { backgroundColor: /^#[0-9A-Fa-f]{6}$/.test(customColorDraft) ? customColorDraft : '#45495A' }]} />
                <TextInput
                  accessibilityLabel="Custom hex color"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={7}
                  onChangeText={setCustomColorDraft}
                  placeholder="#579BFC"
                  placeholderTextColor="#8790A8"
                  style={styles.customColorInput}
                  value={customColorDraft}
                />
              </View>
              <View style={styles.customColorActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setCustomColorTarget(null)}
                  style={styles.customColorCancel}
                >
                  <Text style={styles.customColorCancelText}>Cancel</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={applyCustomColor} style={styles.customColorApply}>
                  <Text style={styles.customColorApplyText}>Apply</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <MenuDrawer
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          onLogout={logout}
          onNavigate={navigate}
        />
      </View>
    </SafeAreaView>
  );
}