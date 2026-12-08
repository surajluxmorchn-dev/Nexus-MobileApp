import MenuDrawer from '@/components/menu/menu';
import * as DocumentPicker from 'expo-document-picker';
import { useNavigation, usePreventRemove } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { styles } from './reporting.styles';

const reportTabs = [
  { id: 'daily', label: 'Daily report', icon: 'clock.arrow.circlepath', androidIcon: 'history' },
  { id: 'monthly', label: 'Monthly Report', icon: 'calendar', androidIcon: 'calendar_month' },
  { id: 'sprint', label: 'Sprint Report', icon: 'chart.bar', androidIcon: 'bar_chart' },
  { id: 'project', label: 'Project Report', icon: 'chart.xyaxis.line', androidIcon: 'show_chart' },
];

const dailyColumns = [
  'Date',
  'Report title',
  'Employee',
  'Project',
  'Sprint',
  'Task',
  'Activity/EOD comment',
  'Work Completed',
  'Status',
  'Progress %',
  'Blockers',
  'Next Steps',
  'Actions',
];

const standardColumns = [
  'Date',
  'Report title',
  'Employee',
  'Project',
  'Sprint',
  'Task',
  'Effort Spent',
  'Work Completed',
  'Status',
];

const columnWidths = {
  Date: 118,
  'Report title': 180,
  Employee: 140,
  Project: 140,
  Sprint: 120,
  Task: 180,
  'Activity/EOD comment': 220,
  'Work Completed': 200,
  Status: 110,
  'Progress %': 110,
  'Effort Spent': 120,
  Blockers: 180,
  'Next Steps': 180,
  Actions: 100,
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function todayInputValue() {
  const today = new Date();
  return formatDateInputValue(today);
}

function formatDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateInputValue(value) {
  if (!value) return new Date();
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

function formatDateDisplay(value) {
  if (!value) return 'dd-mm-yyyy';
  const [year, month, day] = value.split('-');
  return `${day}-${month}-${year}`;
}

function DatePickerField({ label, value, onChange, minimumDate, compact = false }) {
  const [open, setOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = parseDateInputValue(value);
    return new Date(date.getFullYear(), date.getMonth(), 1, 12);
  });
  const minimumValue = minimumDate ? formatDateInputValue(minimumDate) : undefined;
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1, 12).getDay();
    const daysInMonth = new Date(year, month + 1, 0, 12).getDate();
    const dayCount = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from(
      { length: dayCount },
      (_, index) => new Date(year, month, index - firstWeekday + 1, 12),
    );
  }, [calendarMonth]);
  const previousMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1, 12);
  const previousMonthEnd = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 0, 12);
  const previousMonthDisabled = Boolean(
    minimumValue && formatDateInputValue(previousMonthEnd) < minimumValue,
  );

  const openCalendar = () => {
    const date = parseDateInputValue(value);
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1, 12));
    setOpen(true);
  };

  const selectDate = (date) => {
    const nextValue = formatDateInputValue(date);
    if (minimumValue && nextValue < minimumValue) return;
    onChange(nextValue);
    setOpen(false);
  };

  const selectToday = () => {
    const today = new Date();
    if (!minimumValue || formatDateInputValue(today) >= minimumValue) {
      onChange(formatDateInputValue(today));
      setOpen(false);
    }
  };

  return (
    <View style={compact ? [styles.filterField, styles.dateFilterField] : styles.reportFormField}>
      <Text style={compact ? styles.filterLabel : styles.reportFormLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choose ${label.toLowerCase()} date`}
        onPress={openCalendar}
        style={compact ? [styles.filterInputWrap, styles.dateFilterInputWrap] : styles.reportFormInputWrap}
      >
        <View style={styles.datePickerButton}>
          <Text style={compact ? styles.datePickerText : styles.reportDateText}>
            {formatDateDisplay(value)}
          </Text>
          <SymbolView
            name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
            size={16}
            tintColor="#F3F4F7"
          />
        </View>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.datePickerModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
            onPress={() => setOpen(false)}
            style={styles.datePickerModalBackdrop}
          />
          <View style={styles.datePickerModalCard}>
            <Text style={styles.datePickerModalTitle}>{label}</Text>
            <View style={styles.calendarHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                accessibilityState={{ disabled: previousMonthDisabled }}
                disabled={previousMonthDisabled}
                onPress={() => setCalendarMonth(previousMonth)}
                style={styles.calendarNavButton}
              >
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                  size={18}
                  tintColor={previousMonthDisabled ? '#555966' : '#F3F4F7'}
                />
              </Pressable>
              <Text style={styles.calendarMonthTitle}>
                {months[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                onPress={() => setCalendarMonth(
                  new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1, 12),
                )}
                style={styles.calendarNavButton}
              >
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor="#F3F4F7"
                />
              </Pressable>
            </View>
            <View style={styles.calendarWeekRow}>
              {weekdays.map((weekday) => (
                <Text key={weekday} style={styles.calendarWeekday}>{weekday}</Text>
              ))}
            </View>
            <View style={styles.calendarGrid}>
              {calendarDays.map((date) => {
                const dateValue = formatDateInputValue(date);
                const isCurrentMonth = date.getMonth() === calendarMonth.getMonth();
                const isSelected = dateValue === value;
                const isDisabled = Boolean(minimumValue && dateValue < minimumValue);

                return (
                  <Pressable
                    key={dateValue}
                    accessibilityRole="button"
                    accessibilityLabel={date.toLocaleDateString()}
                    accessibilityState={{ selected: isSelected, disabled: isDisabled }}
                    disabled={isDisabled}
                    onPress={() => selectDate(date)}
                    style={[
                      styles.calendarDay,
                      isSelected && styles.calendarDaySelected,
                      isDisabled && styles.calendarDayDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.calendarDayText,
                        !isCurrentMonth && styles.calendarAdjacentDayText,
                        isSelected && styles.calendarDaySelectedText,
                        isDisabled && styles.calendarDayDisabledText,
                      ]}
                    >
                      {date.getDate()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.calendarFooter}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear date"
                onPress={() => {
                  onChange('');
                  setOpen(false);
                }}
                style={styles.calendarFooterButton}
              >
                <Text style={styles.calendarFooterText}>Clear</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select today"
                onPress={selectToday}
                style={styles.calendarFooterButton}
              >
                <Text style={styles.calendarFooterText}>Today</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SelectFilter({ label, value, options, onChange, widthStyle }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={[styles.filterField, widthStyle]}>
      <Text style={styles.filterLabel}>{label}</Text>
      {Platform.OS === 'web' ? (
        <View style={styles.filterInputWrap}>
          {createElement(
            'select',
            {
              'aria-label': `Select ${label.toLowerCase()}`,
              value,
              onChange: (event) => onChange(event.target.value),
              style: {
                flex: 1,
                minWidth: 0,
                height: '100%',
                padding: 0,
                border: 0,
                outline: 'none',
                appearance: 'none',
                background: 'transparent',
                color: '#F3F4F7',
                fontSize: 12,
                colorScheme: 'dark',
              },
            },
            options.map((option) => createElement(
              'option',
              {
                key: option,
                value: option,
                style: { backgroundColor: '#11131C', color: '#F3F4F7' },
              },
              option,
            )),
          )}
          <SymbolView
            name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
            size={17}
            tintColor="#AEB3C5"
          />
        </View>
      ) : (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Select ${label.toLowerCase()}`}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(true)}
            style={styles.filterInputWrap}
          >
            <Text style={styles.filterInput}>{value || `Select ${label.toLowerCase()}`}</Text>
            <SymbolView
              name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }}
              size={17}
              tintColor="#AEB3C5"
            />
          </Pressable>
          <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
            <View style={styles.selectModalRoot}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Close ${label.toLowerCase()} options`}
                onPress={() => setOpen(false)}
                style={styles.selectBackdrop}
              />
              <View style={styles.selectMenu}>
                <Text style={styles.selectMenuTitle}>{label}</Text>
                <ScrollView style={styles.selectOptions}>
                  {options.map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ selected: option === value }}
                      onPress={() => {
                        onChange(option);
                        setOpen(false);
                      }}
                      style={[styles.selectOption, option === value && styles.selectOptionActive]}
                    >
                      <Text style={[styles.selectOptionText, option === value && styles.selectOptionTextActive]}>
                        {option}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            </View>
          </Modal>
        </>
      )}
    </View>
  );
}

function TextFilter({ label, value, onChange, placeholder, widthStyle, searchable = false }) {
  return (
    <View style={[styles.filterField, widthStyle]}>
      <Text style={styles.filterLabel}>{label}</Text>
      <View style={styles.filterInputWrap}>
        {searchable ? (
          <SymbolView
            name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
            size={15}
            tintColor="#8F94A6"
          />
        ) : null}
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor="#8F94A6"
          style={styles.filterInput}
          returnKeyType={searchable ? 'search' : 'done'}
        />
      </View>
    </View>
  );
}

function FormField({ label, value, onChangeText, multiline = false, keyboardType }) {
  return (
    <View style={styles.reportFormField}>
      <Text style={styles.reportFormLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.reportFormInput,
          multiline && styles.reportFormTextArea,
        ]}
      />
    </View>
  );
}

function emptyReportForm() {
  return {
    title: '',
    date: todayInputValue(),
    project: '',
    sprint: '',
    status: '',
    task: '',
    activity: '',
    workCompleted: '',
    blockers: '',
    nextSteps: '',
  };
}

function EmptyReportTable({ title }) {
  return (
    <View style={styles.emptyState}>
      <SymbolView
        name={{ ios: 'doc.text.magnifyingglass', android: 'find_in_page', web: 'find_in_page' }}
        size={28}
        tintColor="#8793B0"
      />
      <Text style={styles.emptyTitle}>No reports available</Text>
      <Text style={styles.emptyMessage}>{title} will appear here when report data is available.</Text>
    </View>
  );
}

function ReportChartIcon({ type }) {
  return (
    <Svg width={21} height={21} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={`report-${type}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#C64EFF" />
          <Stop offset="1" stopColor="#4A7EFF" />
        </LinearGradient>
      </Defs>
      {type === 'sprint' ? (
        <Path d="M4 19V12h4v7M10 19V5h4v14M16 19V9h4v10" fill="none" stroke={`url(#report-${type})`} strokeWidth="2" />
      ) : (
        <Path d="M3 17l6-6 4 3 8-8M16 6h5v5" fill="none" stroke={`url(#report-${type})`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </Svg>
  );
}

function NexusMark() {
  return (
    <Svg width={46} height={38} viewBox="0 0 46 38" accessibilityLabel="Nexus logo">
      <Defs>
        <LinearGradient id="nexusReportingLogo" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#D455FF" />
          <Stop offset="0.55" stopColor="#8559FF" />
          <Stop offset="1" stopColor="#3B7BFF" />
        </LinearGradient>
      </Defs>
      <Path d="M3 20 C10 8, 34 8, 43 16 C34 13, 14 30, 3 24" fill="none" stroke="#A43BFF" strokeWidth={1.5} />
      <Path d="M15 30 L15 8 L31 29 L31 8" fill="none" stroke="url(#nexusReportingLogo)" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export default function ReportingScreen({ onLogout, onNavigate }) {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('daily');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [month, setMonth] = useState(months[new Date().getMonth()]);
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [project, setProject] = useState('');
  const [sprint, setSprint] = useState('');
  const [employee, setEmployee] = useState('');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [form, setForm] = useState(emptyReportForm);
  const [reports, setReports] = useState([]);
  const backNavigationLocked = useRef(false);
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);
  const title = reportTabs.find((tab) => tab.id === activeTab)?.label || 'Daily report';
  const columns = activeTab === 'daily' ? dailyColumns : standardColumns;
  const yearOptions = Array.from({ length: Math.max(12, today.getFullYear() - 2015 + 1) }, (_, index) => String(today.getFullYear() - index));

  usePreventRemove(isAdding, () => setIsAdding(false));

  const handleBack = useCallback(() => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    if (isAdding) {
      setIsAdding(false);
      return;
    }
    if (backNavigationLocked.current || !navigation.canGoBack()) return;

    backNavigationLocked.current = true;
    navigation.goBack();
  }, [isAdding, menuOpen, navigation]);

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

  const filteredReports = useMemo(() => reports.filter((report) => {
    if (activeTab !== 'monthly' && activeTab !== 'project') {
      if (fromDate && report.date < fromDate) return false;
      if (toDate && report.date > toDate) return false;
    }
    if (project && !report.project.toLowerCase().includes(project.toLowerCase())) return false;
    if (sprint && !report.sprint.toLowerCase().includes(sprint.toLowerCase())) return false;
    if (employee && !report.employee.toLowerCase().includes(employee.toLowerCase())) return false;
    if (activeTab === 'monthly') {
      const reportDate = new Date(`${report.date}T12:00:00`);
      if (months[reportDate.getMonth()] !== month || String(reportDate.getFullYear()) !== year) return false;
    }
    const query = search.trim().toLowerCase();
    return !query || Object.values(report).some((value) => String(value || '').toLowerCase().includes(query));
  }), [activeTab, employee, fromDate, month, project, reports, search, sprint, toDate, year]);

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openAddReport = () => {
    setForm(emptyReportForm());
    setIsAdding(true);
    setOptionsOpen(false);
  };

  const saveReport = () => {
    if (!form.title.trim()) {
      Alert.alert('Report title required', 'Enter a title before saving the report.');
      return;
    }
    const report = {
      ...form,
      employee: '',
      effort: '',
      progress: '',
      id: `${Date.now()}`,
    };
    setReports((current) => [report, ...current]);
    setIsAdding(false);
  };

  const chooseSpreadsheet = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (!result.canceled) {
        setSelectedFile(result.assets?.[0] || null);
      }
    } catch (error) {
      Alert.alert('Could not open file picker', error instanceof Error ? error.message : 'Try again.');
    }
  };

  const importSpreadsheet = () => {
    if (!selectedFile) {
      Alert.alert('Choose a spreadsheet', 'Select a file before importing.');
      return;
    }
    Alert.alert('Import unavailable', 'A reporting import API is not configured in this application.');
  };

  const renderColumns = (report) => columns.map((column) => {
    const valueByColumn = {
      Date: report.date,
      'Report title': report.title,
      Employee: report.employee,
      Project: report.project,
      Sprint: report.sprint,
      Task: report.task,
      'Activity/EOD comment': report.activity,
      'Work Completed': report.workCompleted,
      Status: report.status,
      'Progress %': report.progress,
      'Effort Spent': report.effort,
      Blockers: report.blockers,
      'Next Steps': report.nextSteps,
      Actions: '',
    };
    const textAlignLeft = activeTab !== 'daily'
      && ['Report title', 'Task', 'Activity/EOD comment', 'Work Completed', 'Blockers', 'Next Steps'].includes(column);
    return (
      <View
        key={column}
        style={[
          styles.tableCell,
          styles.cellDivider,
          { width: columnWidths[column] || 120 },
        ]}
      >
        <Text
          numberOfLines={2}
          style={[styles.tableCellText, textAlignLeft && styles.tableCellLeft]}
        >
          {valueByColumn[column] || '—'}
        </Text>
      </View>
    );
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.appHeader}>
          <View style={styles.brand}>
            <NexusMark />
            <Text style={styles.brandName}>Nexus</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={searchOpen ? 'Close report search' : 'Search reports'}
              onPress={() => setSearchOpen((open) => !open)}
              style={styles.headerButton}
            >
              <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={18} tintColor="#F4F5FA" />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Notifications" style={styles.headerButton}>
              <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={18} tintColor="#F4F5FA" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'}
              accessibilityState={{ expanded: menuOpen }}
              onPress={() => setMenuOpen((open) => !open)}
              style={styles.headerButton}
            >
              <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={20} tintColor="#F4F5FA" />
            </Pressable>
          </View>
        </View>

        {searchOpen ? (
          <TextInput
            accessibilityLabel="Search reports"
            autoFocus
            value={search}
            onChangeText={setSearch}
            placeholder="Search reports..."
            placeholderTextColor="#8F94A6"
            style={styles.searchInput}
          />
        ) : null}

        <View style={styles.pageHeading}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isAdding ? 'Back to reports' : 'Back to dashboard'}
            onPress={handleBack}
            style={styles.backButton}
          >
            <SymbolView
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={22}
              tintColor="#F4F5FA"
            />
          </Pressable>
          <View style={styles.calendarIcon}>
            <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={21} tintColor="#F4F5FA" />
          </View>
          <View style={styles.headingCopy}>
            <Text style={styles.headingTitle}>End-of-Day Reports</Text>
            <Text style={styles.headingSubtitle}>Review team activity reports</Text>
          </View>
          <View style={styles.optionsWrap}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More reporting options"
              accessibilityState={{ expanded: optionsOpen }}
              onPress={() => setOptionsOpen((open) => !open)}
              style={styles.addButton}
            >
              <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={20} tintColor="#FFFFFF" />
            </Pressable>
            {optionsOpen ? (
              <View style={styles.optionsMenu}>
                <Pressable style={styles.optionsItem} onPress={openAddReport}>
                  <SymbolView name={{ ios: 'plus.circle', android: 'add_circle', web: 'add_circle' }} size={17} tintColor="#F2F3F8" />
                  <Text style={styles.optionsText}>Add report</Text>
                </Pressable>
                <Pressable
                  style={styles.optionsItem}
                  onPress={() => {
                    setImportOpen(true);
                    setOptionsOpen(false);
                  }}
                >
                  <SymbolView name={{ ios: 'tablecells', android: 'upload_file', web: 'upload_file' }} size={17} tintColor="#F2F3F8" />
                  <Text style={styles.optionsText}>Import spreadsheet</Text>
                </Pressable>
                <Pressable style={styles.optionsItem} onPress={() => setOptionsOpen(false)}>
                  <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor="#F2F3F8" />
                  <Text style={styles.optionsText}>Refresh</Text>
                </Pressable>
              </View>
            ) : null}
          </View>
        </View>

        {!isAdding ? (
          <>
            <View style={styles.tabGrid}>
              {reportTabs.map((tab) => (
                <Pressable
                  key={tab.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === tab.id }}
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tab, activeTab === tab.id && styles.tabActive]}
                >
                  {tab.id === 'sprint' || tab.id === 'project' ? (
                    <ReportChartIcon type={tab.id} />
                  ) : (
                    <SymbolView
                      name={{ ios: tab.icon, android: tab.androidIcon, web: tab.androidIcon }}
                      size={17}
                      tintColor="#F4F5FA"
                    />
                  )}
                  <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
                </Pressable>
              ))}
            </View>
            <ScrollView
              horizontal
              style={styles.filters}
              contentContainerStyle={styles.filterRow}
              showsHorizontalScrollIndicator={false}
              accessibilityLabel="Report filters"
            >
              {activeTab === 'monthly' ? (
                <>
                  <SelectFilter label="Month" value={month} options={months} onChange={setMonth} />
                  <SelectFilter label="Year" value={year} options={yearOptions} onChange={setYear} widthStyle={styles.yearFilterField} />
                </>
              ) : activeTab !== 'project' ? (
                <>
                  <DatePickerField
                    label="From"
                    value={fromDate}
                    onChange={setFromDate}
                    minimumDate={today}
                    compact
                  />
                  <DatePickerField label="To" value={toDate} onChange={setToDate} compact />
                </>
              ) : null}
              <TextFilter label="Project" value={project} onChange={setProject} placeholder="All projects" />
              <TextFilter label="Sprint" value={sprint} onChange={setSprint} placeholder="All sprints" />
              <TextFilter label="Employee" value={employee} onChange={setEmployee} placeholder="All employees" />
              <TextFilter
                label="Search"
                value={search}
                onChange={setSearch}
                placeholder="Search reports..."
                widthStyle={styles.searchFilterField}
                searchable
              />
            </ScrollView>
            <View style={styles.listHeading}>
              <Text style={styles.listTitle}>{title}</Text>
              <Text style={styles.entryCount}>{filteredReports.length} entries</Text>
            </View>
            <View style={styles.tableViewport}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.table}>
                  <View style={[styles.tableRow, styles.tableHeader]}>
                    {columns.map((column) => {
                      const textAlignLeft = activeTab !== 'daily'
                        && ['Report title', 'Task', 'Activity/EOD comment', 'Work Completed', 'Blockers', 'Next Steps'].includes(column);
                      return (
                        <View
                          key={column}
                          style={[
                            styles.tableCell,
                            styles.cellDivider,
                            { width: columnWidths[column] || 120 },
                          ]}
                        >
                          <Text
                            style={[
                              styles.tableCellText,
                              styles.tableHeaderText,
                              textAlignLeft && styles.tableCellLeft,
                            ]}
                          >
                            {column}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                  {filteredReports.map((report) => (
                    <View key={report.id} style={styles.tableRow}>
                      {renderColumns(report)}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
            {filteredReports.length === 0 ? <EmptyReportTable title={title} /> : null}
          </>
        ) : (
          <View style={styles.reportFormCard}>
            <View style={styles.reportFormHeader}>
              <Text style={styles.reportFormTitle}>Add daily report</Text>
              <Text style={styles.reportFormSubtitle}>Enter the team activity details below.</Text>
            </View>
            <FormField label="Title" value={form.title} onChangeText={(value) => updateForm('title', value)} />
            <View style={styles.reportFormRow}>
              <DatePickerField
                label="Date"
                value={form.date}
                onChange={(value) => updateForm('date', value)}
                minimumDate={today}
              />
              <FormField label="Project" value={form.project} onChangeText={(value) => updateForm('project', value)} />
            </View>
            <View style={styles.reportFormRow}>
              <FormField label="Sprint" value={form.sprint} onChangeText={(value) => updateForm('sprint', value)} />
              <FormField label="Status" value={form.status} onChangeText={(value) => updateForm('status', value)} />
            </View>
            <FormField label="Task" value={form.task} onChangeText={(value) => updateForm('task', value)} />
            <FormField label="Activity/EOD comments" value={form.activity} onChangeText={(value) => updateForm('activity', value)} multiline />
            <FormField label="Work completed" value={form.workCompleted} onChangeText={(value) => updateForm('workCompleted', value)} multiline />
            <FormField label="Blockers" value={form.blockers} onChangeText={(value) => updateForm('blockers', value)} multiline />
            <FormField label="Next steps" value={form.nextSteps} onChangeText={(value) => updateForm('nextSteps', value)} multiline />
            <View style={styles.reportFormActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setIsAdding(false)}
                style={styles.reportCancelButton}
              >
                <Text style={styles.reportCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={saveReport}
                style={styles.reportSaveButton}
              >
                <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={16} tintColor="#FFFFFF" />
                <Text style={styles.reportSaveText}>Save report</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      <MenuDrawer
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={onLogout}
        onNavigate={onNavigate}
      />

      <Modal visible={importOpen} transparent animationType="fade" onRequestClose={() => setImportOpen(false)}>
        <View style={styles.importModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close import dialog"
            onPress={() => setImportOpen(false)}
            style={styles.importBackdrop}
          />
          <View style={styles.importDialog}>
            <View style={styles.importHeader}>
              <Text style={styles.importTitle}>Import spreadsheet</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setImportOpen(false)}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={18} tintColor="#F6F7FB" />
              </Pressable>
            </View>
            <Text style={styles.importDescription}>Choose a spreadsheet file to import report data.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={chooseSpreadsheet}
              style={styles.fileSelectButton}
            >
              <SymbolView name={{ ios: 'folder', android: 'folder_open', web: 'folder_open' }} size={17} tintColor="#E4E6ED" />
              <Text numberOfLines={1} style={styles.fileSelectText}>
                {selectedFile?.name || 'Choose spreadsheet'}
              </Text>
            </Pressable>
            <View style={styles.importActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setImportOpen(false)}
                style={styles.importCancelButton}
              >
                <Text style={styles.importCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={importSpreadsheet}
                style={styles.importSubmitButton}
              >
                <SymbolView name={{ ios: 'square.and.arrow.down', android: 'file_download', web: 'file_download' }} size={16} tintColor="#FFFFFF" />
                <Text style={styles.importSubmitText}>Import rows</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
