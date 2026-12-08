import { useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import { SymbolView } from 'expo-symbols';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import NexusLogo from '@/components/nexus-logo';
import MenuDrawer from '@/components/menu/menu';
import { styles } from './resourcing.js';

const chartColors = {
  teal: '#43D4BE',
  blue: '#268BFF',
  yellow: '#FFC928',
  pink: '#EF668D',
  purple: '#8D76FF',
  muted: '#74798A',
};

const chartGroups = [
  {
    title: 'Recommended',
    category: 'Recommended',
    charts: [
      { id: 'incomplete-task-project', title: 'Incomplete task by project', type: 'bars' },
      { id: 'projects-status', title: 'Projects by Status', type: 'donut' },
    ],
  },
  {
    title: 'Resourcing',
    category: 'Resourcing',
    charts: [
      { id: 'estimated-actual-assignee', title: 'Estimated and actual time by assignee', type: 'bars', isNew: true },
      { id: 'estimated-actual-time', title: 'Estimated and actual time over time', type: 'line' },
      { id: 'task-assignee-status', title: 'Task by assignee and task status', type: 'bars', isNew: true },
      { id: 'upcoming-assignee-week', title: 'Upcoming tasks by assignee this week', type: 'upcoming' },
      { id: 'month-task-project', title: "This month's task by project", type: 'bars' },
      { id: 'custom-field-total', title: 'Custom field total', type: 'metric' },
      { id: 'projects-owner', title: 'Projects by owner', type: 'upcoming' },
      { id: 'projects-portfolio', title: 'Projects by portfolio', type: 'bars' },
      { id: 'tasks-creator', title: 'Tasks by creator', type: 'upcoming' },
    ],
  },
  {
    title: 'Work health',
    category: 'Work Health',
    charts: [
      { id: 'time-custom-field', title: 'Time in custom field', type: 'bars' },
      { id: 'tasks-custom-field', title: 'Tasks by custom field', type: 'donut' },
      { id: 'overdue-project', title: 'Overdue tasks by project', type: 'bars' },
      { id: 'upcoming-project', title: 'Upcoming tasks by project', type: 'bars' },
      { id: 'custom-total-projects', title: 'Custom field total by projects', type: 'bars' },
      { id: 'projects-custom-field', title: 'Projects by custom field', type: 'donut' },
      { id: 'goals-status', title: 'Goals by Status', type: 'donut' },
    ],
  },
  {
    title: 'Progress',
    category: 'Progress',
    charts: [
      { id: 'most-completed', title: 'Projects with the most Completed', type: 'bars' },
      { id: 'completion-status-month', title: 'Tasks by Completion status this month', type: 'donut' },
      { id: 'tasks-completed-month', title: 'Tasks completed by month', type: 'line' },
    ],
  },
  {
    title: 'Work connection',
    category: 'Progress',
    charts: [
      { id: 'goal', title: 'Goal', type: 'line', isNew: true },
    ],
  },
];

const chartCategories = ['Recommended', 'Resourcing', 'Work Health', 'Progress'];
const defaultChartIds = [
  'incomplete-task-project',
  'projects-status',
  'estimated-actual-time-over-time',
  'upcoming-tasks-to-assign',
  'custom-field-total',
  'time-custom-field',
  'overdue-project',
];
const calendarMonths = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const calendarWeekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseProjectDate(value) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return timestamp;
}

function formatProjectDate(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`;
}

function formatCalendarDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}-${date.getFullYear()}`;
}

function parseCalendarDate(value) {
  if (parseProjectDate(value) === null) return new Date();
  const [day, month, year] = value.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

function ProjectDateField({ label, value, onChange, minimumDate }) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = parseCalendarDate(value);
    return new Date(date.getFullYear(), date.getMonth(), 1, 12);
  });
  const minimumTimestamp = minimumDate ? parseProjectDate(minimumDate) : null;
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
    minimumTimestamp !== null && parseProjectDate(formatCalendarDate(previousMonthEnd)) < minimumTimestamp,
  );
  const today = new Date();
  const todayDisabled = Boolean(
    minimumTimestamp !== null && parseProjectDate(formatCalendarDate(today)) < minimumTimestamp,
  );

  const openCalendar = () => {
    const date = parseCalendarDate(value);
    setCalendarMonth(new Date(date.getFullYear(), date.getMonth(), 1, 12));
    setCalendarOpen(true);
  };

  const selectDate = (date) => {
    const nextValue = formatCalendarDate(date);
    const timestamp = parseProjectDate(nextValue);
    if (minimumTimestamp !== null && timestamp < minimumTimestamp) return;
    onChange(nextValue);
    setCalendarOpen(false);
  };

  return (
    <View style={styles.projectDateField}>
      <Text style={styles.projectFormLabel}>{label}</Text>
      <View style={styles.projectDateInput}>
        <TextInput
          accessibilityLabel={label}
          keyboardType="numeric"
          onChangeText={(nextValue) => onChange(formatProjectDate(nextValue))}
          placeholder="dd-mm-yyyy"
          placeholderTextColor="#F0F1F5"
          style={styles.projectDateTextInput}
          value={value}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Choose ${label.toLowerCase()}`}
          onPress={openCalendar}
          style={styles.projectCalendarButton}
        >
          <SymbolView
            name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }}
            size={16}
            tintColor="#F0F1F5"
          />
        </Pressable>
      </View>
      <Modal
        visible={calendarOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCalendarOpen(false)}
      >
        <View style={styles.projectCalendarModalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close date picker"
            onPress={() => setCalendarOpen(false)}
            style={styles.projectCalendarBackdrop}
          />
          <View style={styles.projectCalendarCard}>
            <Text style={styles.projectCalendarTitle}>{label}</Text>
            <View style={styles.projectCalendarHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Previous month"
                accessibilityState={{ disabled: previousMonthDisabled }}
                disabled={previousMonthDisabled}
                onPress={() => setCalendarMonth(previousMonth)}
                style={styles.projectCalendarNavButton}
              >
                <SymbolView
                  name={{ ios: 'chevron.left', android: 'chevron_left', web: 'chevron_left' }}
                  size={18}
                  tintColor={previousMonthDisabled ? '#555966' : '#F3F4F7'}
                />
              </Pressable>
              <Text style={styles.projectCalendarMonthTitle}>
                {calendarMonths[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Next month"
                onPress={() => setCalendarMonth(
                  new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1, 12),
                )}
                style={styles.projectCalendarNavButton}
              >
                <SymbolView
                  name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                  size={18}
                  tintColor="#F3F4F7"
                />
              </Pressable>
            </View>
            <View style={styles.projectCalendarWeekRow}>
              {calendarWeekdays.map((weekday) => (
                <Text key={weekday} style={styles.projectCalendarWeekday}>{weekday}</Text>
              ))}
            </View>
            <View style={styles.projectCalendarGrid}>
              {calendarDays.map((date) => {
                const dateValue = formatCalendarDate(date);
                const isCurrentMonth = date.getMonth() === calendarMonth.getMonth();
                const isSelected = dateValue === value;
                const isDisabled = Boolean(
                  minimumTimestamp !== null && parseProjectDate(dateValue) < minimumTimestamp,
                );

                return (
                  <Pressable
                    key={dateValue}
                    accessibilityRole="button"
                    accessibilityLabel={date.toLocaleDateString()}
                    accessibilityState={{ selected: isSelected, disabled: isDisabled }}
                    disabled={isDisabled}
                    onPress={() => selectDate(date)}
                    style={[
                      styles.projectCalendarDay,
                      isSelected && styles.projectCalendarDaySelected,
                      isDisabled && styles.projectCalendarDayDisabled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.projectCalendarDayText,
                        !isCurrentMonth && styles.projectCalendarAdjacentDayText,
                        isSelected && styles.projectCalendarDaySelectedText,
                        isDisabled && styles.projectCalendarDayDisabledText,
                      ]}
                    >
                      {date.getDate()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.projectCalendarFooter}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear date"
                onPress={() => {
                  onChange('');
                  setCalendarOpen(false);
                }}
                style={styles.projectCalendarFooterButton}
              >
                <Text style={styles.projectCalendarFooterText}>Clear</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select today"
                disabled={todayDisabled}
                onPress={() => selectDate(today)}
                style={styles.projectCalendarFooterButton}
              >
                <Text style={styles.projectCalendarFooterText}>Today</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function ChartCard({ title, children, compact = false, onDelete }) {
  return (
    <View style={[styles.chartCard, compact && styles.compactChartCard]}>
      <View style={styles.chartHeader}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title} chart`}
          onPress={onDelete}
          style={styles.chartDeleteButton}
        >
          <SymbolView
            name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
            size={16}
            tintColor="#7F8494"
          />
        </Pressable>
      </View>
      {children}
    </View>
  );
}

function BarChart({ bars }) {
  return (
    <Svg width="100%" height={76} viewBox="0 0 320 100" preserveAspectRatio="none">
      <Line x1="8" y1="88" x2="312" y2="88" stroke="#777B87" strokeWidth="1" />
      {bars.map((bar, index) => (
        <Rect
          key={`${bar.color}-${index}`}
          x={18 + index * 38}
          y={88 - bar.height}
          width="16"
          height={bar.height}
          fill={bar.color}
        />
      ))}
    </Svg>
  );
}

function ProjectsStatusChart() {
  const segments = [
    { label: 'On track', value: 0.57, color: chartColors.teal },
    { label: 'At risk', value: 0.25, color: chartColors.yellow },
    { label: 'Delayed', value: 0.18, color: chartColors.pink },
  ];
  const circumference = 2 * Math.PI * 31;
  let offset = 0;
  const arcs = segments.map((segment) => {
    const length = circumference * segment.value;
    const arc = { ...segment, length, offset };
    offset += length;
    return arc;
  });

  return (
    <View style={styles.donutContent}>
      <Svg width={104} height={104} viewBox="0 0 104 104">
        <Circle cx="52" cy="52" r="31" fill="none" stroke="#292D39" strokeWidth="17" />
        {arcs.map((arc) => (
          <Circle
            key={arc.label}
            cx="52"
            cy="52"
            r="31"
            fill="none"
            stroke={arc.color}
            strokeWidth="17"
            strokeDasharray={`${arc.length} ${circumference - arc.length}`}
            strokeDashoffset={-arc.offset}
            transform="rotate(-90 52 52)"
          />
        ))}
        <Circle cx="52" cy="52" r="17" fill="#191A21" />
      </Svg>
      <View style={styles.legend}>
        {segments.map((segment) => (
          <View key={segment.label} style={styles.legendRow}>
            <View style={[styles.legendSwatch, { backgroundColor: segment.color }]} />
            <Text style={styles.legendText}>{segment.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function LineChart({ secondary = false }) {
  return (
    <Svg width="100%" height={82} viewBox="0 0 320 100" preserveAspectRatio="none">
      <Line x1="8" y1="88" x2="312" y2="88" stroke="#777B87" strokeWidth="1" />
      <Path
        d={secondary ? 'M10 80 L58 54 L106 67 L154 44 L202 61 L250 40 L310 24' : 'M10 72 L58 44 L106 63 L154 31 L202 55 L250 47 L310 20'}
        fill="none"
        stroke={chartColors.purple}
        strokeWidth="2"
      />
      <Path
        d={secondary ? 'M10 67 L58 70 L106 48 L154 57 L202 41 L250 65 L310 53' : 'M10 82 L58 61 L106 75 L154 54 L202 69 L250 59 L310 42'}
        fill="none"
        stroke="#8995B3"
        strokeWidth="1.5"
      />
    </Svg>
  );
}

function UpcomingTasksChart() {
  const points = [32, 54, 80, 112, 137];
  return (
    <Svg width="100%" height={78} viewBox="0 0 320 100" preserveAspectRatio="none">
      <Line x1="8" y1="80" x2="312" y2="80" stroke="#777B87" strokeWidth="1" />
      {points.map((x, index) => (
        <Circle
          key={x}
          cx={x}
          cy={index % 2 ? 40 : 56}
          r="4"
          fill={index % 2 ? chartColors.blue : chartColors.teal}
        />
      ))}
      {points.slice(0, 4).map((x, index) => (
        <Line key={x} x1={x} y1={index % 2 ? 40 : 56} x2={x} y2="80" stroke={chartColors.pink} strokeWidth="1" />
      ))}
      {points.slice(0, 4).map((x, index) => (
        <Circle key={`task-${x}`} cx={x} cy="91" r="5" fill="#E8B3A8" />
      ))}
    </Svg>
  );
}

function CatalogChartPreview({ type }) {
  if (type === 'donut') {
    return (
      <View style={styles.catalogDonutWrap}>
        <Svg width={76} height={76} viewBox="0 0 76 76">
          <Circle cx="38" cy="38" r="24" fill="none" stroke="#ED4E77" strokeWidth="13" />
          <Circle
            cx="38"
            cy="38"
            r="24"
            fill="none"
            stroke={chartColors.teal}
            strokeWidth="13"
            strokeDasharray="83 151"
            strokeDashoffset="-49"
            transform="rotate(-90 38 38)"
          />
          <Circle
            cx="38"
            cy="38"
            r="24"
            fill="none"
            stroke={chartColors.yellow}
            strokeWidth="13"
            strokeDasharray="34 151"
            strokeDashoffset="-132"
            transform="rotate(-90 38 38)"
          />
          <Circle cx="38" cy="38" r="13" fill="#191A21" />
        </Svg>
        <View style={styles.catalogLegend}>
          <View style={[styles.catalogLegendMark, { backgroundColor: '#ED4E77' }]} />
          <View style={[styles.catalogLegendMark, { backgroundColor: chartColors.teal }]} />
          <View style={[styles.catalogLegendMark, { backgroundColor: chartColors.yellow }]} />
        </View>
      </View>
    );
  }

  if (type === 'metric') {
    return (
      <View style={styles.catalogMetricWrap}>
        <View style={styles.catalogMetric}>
          <Text style={styles.catalogMetricText}>133</Text>
          <View style={styles.catalogMetricUnderline} />
        </View>
      </View>
    );
  }

  if (type === 'line') {
    return (
      <Svg width="100%" height={76} viewBox="0 0 180 90" preserveAspectRatio="none">
        <Line x1="5" y1="76" x2="175" y2="76" stroke="#9A9CA5" strokeWidth="1" />
        <Path d="M12 62 L42 45 L72 62 L103 47 L140 29 L170 12" fill="none" stroke="#9C83FF" strokeWidth="1.5" />
        <Path d="M12 72 L42 55 L72 69 L103 54 L140 36 L170 20" fill="none" stroke="#E8C367" strokeWidth="1.2" />
      </Svg>
    );
  }

  if (type === 'upcoming') {
    return (
      <Svg width="100%" height={76} viewBox="0 0 180 90" preserveAspectRatio="none">
        <Line x1="5" y1="64" x2="175" y2="64" stroke="#9A9CA5" strokeWidth="1" />
        {[30, 62, 94, 126].map((x, index) => (
          <Line key={`line-${x}`} x1={x} y1="39" x2={x} y2="64" stroke={chartColors.blue} strokeWidth="1" />
        ))}
        {[30, 62, 94, 126].map((x) => (
          <Circle key={`top-${x}`} cx={x} cy="39" r="3" fill={chartColors.teal} />
        ))}
        {[30, 62, 94, 126].map((x, index) => (
          <Circle key={`bottom-${x}`} cx={x} cy="76" r="5" fill="#E8B3A8" />
        ))}
      </Svg>
    );
  }

  return (
    <Svg width="100%" height={76} viewBox="0 0 180 90" preserveAspectRatio="none">
      <Line x1="5" y1="76" x2="175" y2="76" stroke="#9A9CA5" strokeWidth="1" />
      {[{ x: 16, h: 38, c: chartColors.blue }, { x: 39, h: 22, c: chartColors.teal }, { x: 62, h: 57, c: chartColors.yellow }, { x: 85, h: 34, c: '#F08B38' }].map((bar) => (
        <Rect key={bar.x} x={bar.x} y={76 - bar.h} width="10" height={bar.h} fill={bar.c} />
      ))}
    </Svg>
  );
}

function CatalogChartCard({ chart, onSelect }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Add chart: ${chart.title}`}
      onPress={() => onSelect(chart)}
      style={styles.catalogCard}
    >
      <Text style={styles.catalogTitle}>{chart.title}</Text>
      {chart.isNew ? <Text style={styles.catalogNew}>New</Text> : null}
      <View style={styles.catalogPreview}>
        <CatalogChartPreview type={chart.type} />
      </View>
    </Pressable>
  );
}

function AddChartPanel({ onClose, onSelect, height, onLayout }) {
  const [activeCategory, setActiveCategory] = useState('Recommended');
  const catalogRef = useRef(null);
  const sectionOffsets = useRef({});

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.y
      + Math.max(24, event.nativeEvent.layoutMeasurement.height * 0.3);
    let nextCategory = 'Recommended';

    chartGroups.forEach((group) => {
      const sectionOffset = sectionOffsets.current[group.title];
      if (sectionOffset !== undefined && sectionOffset <= scrollPosition) {
        nextCategory = group.category;
      }
    });

    setActiveCategory((currentCategory) => (
      currentCategory === nextCategory ? currentCategory : nextCategory
    ));
  };

  const scrollToCategory = (category) => {
    const group = chartGroups.find((item) => item.category === category);
    if (!group || !catalogRef.current) return;

    const sectionOffset = sectionOffsets.current[group.title];
    if (sectionOffset !== undefined) {
      catalogRef.current.scrollTo({ y: sectionOffset, animated: true });
    }
  };

  return (
    <View onLayout={onLayout} style={[styles.addChartSection, { height }]}>
      <View style={styles.addChartHeader}>
        <Text style={styles.addChartTitle}>Add Chart</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close Add Chart"
          onPress={onClose}
          style={styles.closeAddChartButton}
        >
          <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={20} tintColor="#F4F5FA" />
        </Pressable>
      </View>
      <View style={styles.categoryTabs}>
        {chartCategories.map((category) => (
          <Pressable
            key={category}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeCategory === category }}
            onPress={() => scrollToCategory(category)}
            style={[styles.categoryTab, activeCategory === category && styles.categoryTabActive]}
          >
            <Text style={[styles.categoryTabText, activeCategory === category && styles.categoryTabTextActive]}>
              {category}
            </Text>
          </Pressable>
        ))}
      </View>
      <ScrollView
        ref={catalogRef}
        nestedScrollEnabled
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.catalogScroll}
        contentContainerStyle={styles.catalogContent}
        showsVerticalScrollIndicator={false}
      >
        {chartGroups.map((group) => (
          <View
            key={group.title}
            onLayout={(event) => { sectionOffsets.current[group.title] = event.nativeEvent.layout.y; }}
            style={styles.catalogSection}
          >
            <Text style={styles.catalogSectionTitle}>{group.title}</Text>
            <View style={styles.catalogGrid}>
              {group.charts.map((chart) => (
                <CatalogChartCard key={chart.id} chart={chart} onSelect={onSelect} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function MetricCard({ onDelete }) {
  return (
    <ChartCard title="Custom field total" compact onDelete={onDelete}>
      <View style={styles.metricWrap}>
        <View style={styles.metricTile}>
          <Text style={styles.metricValue}>133</Text>
        </View>
      </View>
    </ChartCard>
  );
}

function ResourcingChartContent({ visibleChartIds, onDelete }) {
  return (
    <>
      {visibleChartIds.includes('incomplete-task-project') ? (
        <ChartCard
          title="Incomplete task by project"
          onDelete={() => onDelete('incomplete-task-project')}
        >
          <BarChart bars={[
            { height: 39, color: chartColors.teal },
            { height: 26, color: chartColors.teal },
            { height: 56, color: chartColors.teal },
            { height: 34, color: chartColors.teal },
          ]} />
        </ChartCard>
      ) : null}

      {visibleChartIds.includes('projects-status') ? (
        <ChartCard title="Projects by status" onDelete={() => onDelete('projects-status')}>
          <ProjectsStatusChart />
        </ChartCard>
      ) : null}

      {visibleChartIds.includes('estimated-actual-time-over-time') ? (
        <ChartCard
          title="Estimated and actual time over time"
          onDelete={() => onDelete('estimated-actual-time-over-time')}
        >
          <LineChart />
        </ChartCard>
      ) : null}

      {visibleChartIds.includes('upcoming-tasks-to-assign') ? (
        <ChartCard
          title="Upcoming tasks to assign this week"
          onDelete={() => onDelete('upcoming-tasks-to-assign')}
        >
          <UpcomingTasksChart />
        </ChartCard>
      ) : null}

      {visibleChartIds.includes('custom-field-total') ? (
        <MetricCard onDelete={() => onDelete('custom-field-total')} />
      ) : null}

      {visibleChartIds.includes('time-custom-field') ? (
        <ChartCard title="Time in custom field" onDelete={() => onDelete('time-custom-field')}>
          <BarChart bars={[
            { height: 36, color: chartColors.blue },
            { height: 26, color: chartColors.teal },
            { height: 52, color: chartColors.yellow },
            { height: 31, color: '#F08B38' },
          ]} />
        </ChartCard>
      ) : null}

      {visibleChartIds.includes('overdue-project') ? (
        <ChartCard title="Overdue tasks by project" onDelete={() => onDelete('overdue-project')}>
          <BarChart bars={[
            { height: 37, color: chartColors.pink },
            { height: 24, color: '#E9829D' },
            { height: 55, color: chartColors.teal },
            { height: 32, color: '#54C7B4' },
          ]} />
        </ChartCard>
      ) : null}
    </>
  );
}

export default function Resourcing({ onLogout, onNavigate }) {
  const { height: windowHeight } = useWindowDimensions();
  const [menuOpen, setMenuOpen] = useState(false);
  const [addChartOpen, setAddChartOpen] = useState(false);
  const [activeView, setActiveView] = useState('charts');
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [projectError, setProjectError] = useState('');
  const [projects, setProjects] = useState([]);
  const [addedCharts, setAddedCharts] = useState([]);
  const [visibleDefaultCharts, setVisibleDefaultCharts] = useState(defaultChartIds);
  const chartInstanceId = useRef(0);
  const scrollRef = useRef(null);
  const catalogOffset = useRef(null);
  const shouldScrollToCatalog = useRef(false);
  const catalogHeight = Math.min(windowHeight * 0.9, 760);

  const openAddChart = () => {
    shouldScrollToCatalog.current = true;
    setAddChartOpen(true);
    setTimeout(() => {
      if (!shouldScrollToCatalog.current) return;
      if (scrollRef.current && catalogOffset.current !== null) {
        scrollRef.current.scrollTo({ y: catalogOffset.current, animated: true });
      }
      shouldScrollToCatalog.current = false;
    }, 100);
  };

  const addChart = (chart) => {
    const instanceId = `${chart.id}-${chartInstanceId.current}`;
    chartInstanceId.current += 1;
    setAddedCharts((currentCharts) => [...currentCharts, { ...chart, instanceId }]);
    setAddChartOpen(false);
  };

  const deleteDefaultChart = (chartId) => {
    setVisibleDefaultCharts((currentCharts) => currentCharts.filter((id) => id !== chartId));
  };

  const deleteAddedChart = (instanceId) => {
    setAddedCharts((currentCharts) => currentCharts.filter((chart) => chart.instanceId !== instanceId));
  };

  const selectView = (view) => {
    setActiveView(view);
    if (view === 'projects') {
      shouldScrollToCatalog.current = false;
      setAddChartOpen(false);
    }
  };

  const openNewProject = () => {
    setEditingProjectId(null);
    setProjectName('');
    setStartDate('');
    setEndDate('');
    setProjectError('');
    setNewProjectOpen(true);
  };

  const editProject = (project) => {
    setEditingProjectId(project.id);
    setProjectName(project.name);
    setStartDate(project.startDate);
    setEndDate(project.endDate);
    setProjectError('');
    setNewProjectOpen(true);
  };

  const deleteProject = (projectId) => {
    setProjects((currentProjects) => currentProjects.filter((project) => project.id !== projectId));
  };

  const closeNewProject = () => {
    setProjectError('');
    setEditingProjectId(null);
    setNewProjectOpen(false);
  };

  const createProject = () => {
    const parsedStartDate = parseProjectDate(startDate);
    const parsedEndDate = parseProjectDate(endDate);

    if (!projectName.trim() || parsedStartDate === null || parsedEndDate === null) {
      setProjectError('Enter a project name and valid dates (dd-mm-yyyy).');
      return;
    }

    if (parsedStartDate > parsedEndDate) {
      setProjectError('End Date must be on or after Start Date.');
      return;
    }

    if (editingProjectId) {
      setProjects((currentProjects) => currentProjects.map((project) => (
        project.id === editingProjectId
          ? {
            ...project,
            name: projectName.trim(),
            startDate: startDate.trim(),
            endDate: endDate.trim(),
          }
          : project
      )));
    } else {
      setProjects((currentProjects) => [
        ...currentProjects,
        {
          id: `${Date.now()}-${currentProjects.length}`,
          name: projectName.trim(),
          startDate: startDate.trim(),
          endDate: endDate.trim(),
        },
      ]);
    }
    setProjectName('');
    setStartDate('');
    setEndDate('');
    setProjectError('');
    setEditingProjectId(null);
    setNewProjectOpen(false);
  };

  const projectsView = activeView === 'projects';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.page}>
        <View style={styles.appHeader}>
          <View style={styles.brand}>
            <NexusLogo size={28} />
            <Text style={styles.brandName}>Nexus</Text>
          </View>
          <View style={styles.headerActions}>
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={20} tintColor="#F4F5FA" />
            <SymbolView name={{ ios: 'bell', android: 'notifications_none', web: 'notifications_none' }} size={20} tintColor="#F4F5FA" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              onPress={() => setMenuOpen(true)}
              style={styles.menuButton}
            >
              <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={20} tintColor="#F4F5FA" />
            </Pressable>
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.dashboardScroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            onPress={() => onNavigate?.('work/home')}
            style={styles.backLink}
          >
            <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={18} tintColor="#F2F3F8" />
            <Text style={styles.backText}>TRACKER</Text>
          </Pressable>

          <Text style={styles.pageTitle}>Resourcing</Text>

          <View style={styles.toolbar}>
            <View style={styles.tabs}>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: !projectsView }}
                onPress={() => selectView('charts')}
                style={[styles.tab, !projectsView && styles.activeTab]}
              >
                <SymbolView name={{ ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' }} size={16} tintColor={!projectsView ? '#FFFFFF' : '#CBD0DF'} />
                <Text style={[styles.tabText, !projectsView && styles.activeTabText]}>Charts</Text>
              </Pressable>
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: projectsView }}
                onPress={() => selectView('projects')}
                style={[styles.tab, projectsView && styles.activeTab]}
              >
                <SymbolView name={{ ios: 'person.2', android: 'groups', web: 'groups' }} size={16} tintColor={projectsView ? '#FFFFFF' : '#CBD0DF'} />
                <Text style={[styles.tabText, projectsView && styles.activeTabText]}>Projects &amp; Capacity</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={projectsView ? 'New Project' : 'Add chart'}
              onPress={projectsView ? openNewProject : openAddChart}
              style={[styles.addChartButton, projectsView && styles.projectToolbarButton]}
            >
              <Text style={styles.addChartText}>{projectsView ? '+ New Project' : '+ Add chart'}</Text>
            </Pressable>
          </View>

          <View style={[styles.summaryCard, projectsView && styles.projectsSummaryCard]}>
            {projectsView ? (
              <View style={styles.summaryLabelGroup}>
                <SymbolView name={{ ios: 'clock', android: 'schedule', web: 'schedule' }} size={16} tintColor="#8C929F" />
                <Text style={styles.summaryLabel}>Total Allocated Hours</Text>
              </View>
            ) : <Text style={styles.summaryLabel}>Total Allocated Hours</Text>}
            <Text style={styles.summaryValue}>570 hrs</Text>
          </View>
          <View style={styles.summaryRow}>
            <View style={[styles.summaryCard, styles.halfSummaryCard, projectsView && styles.projectsSummaryCard]}>
              {projectsView ? (
                <View style={styles.summaryLabelGroup}>
                  <SymbolView name={{ ios: 'square.stack.3d.up', android: 'inventory_2', web: 'layers' }} size={16} tintColor="#8C929F" />
                  <Text style={styles.summaryLabel}>Active Projects</Text>
                </View>
              ) : <Text style={styles.summaryLabel}>Active Projects</Text>}
              <Text style={styles.summaryValue}>{projects.length}</Text>
            </View>
            <View style={[styles.summaryCard, styles.halfSummaryCard, projectsView && styles.projectsSummaryCard]}>
              {projectsView ? (
                <View style={styles.summaryLabelGroup}>
                  <SymbolView name={{ ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' }} size={16} tintColor="#8C929F" />
                  <Text style={styles.summaryLabel}>Active Charts</Text>
                </View>
              ) : <Text style={styles.summaryLabel}>Active Charts</Text>}
              <Text style={styles.summaryValue}>{visibleDefaultCharts.length + addedCharts.length}</Text>
            </View>
          </View>

          {projectsView ? (
            projects.length === 0 ? (
              <View style={styles.projectEmptyState}>
                <Text style={styles.projectEmptyTitle}>No Resourcing Projects yet</Text>
                <Text style={styles.projectEmptyDescription}>
                  Create your first project to plan team capacity{'\n'}and assign hours.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="New Project"
                  onPress={openNewProject}
                  style={styles.projectNewButton}
                >
                  <Text style={styles.addChartText}>+ New Project</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.projectList}>
                {projects.map((project) => (
                  <View key={project.id} style={styles.projectCard}>
                    <View style={styles.projectCardContent}>
                      <Text style={styles.projectCardTitle}>{project.name}</Text>
                      <Text style={styles.projectCardDates}>
                        {project.startDate} - {project.endDate}
                      </Text>
                    </View>
                    <View style={styles.projectCardActions}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Edit project ${project.name}`}
                        onPress={() => editProject(project)}
                        style={styles.projectCardActionButton}
                      >
                        <SymbolView
                          name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
                          size={17}
                          tintColor="#AEB3C5"
                        />
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Delete project ${project.name}`}
                        onPress={() => deleteProject(project.id)}
                        style={styles.projectCardActionButton}
                      >
                        <SymbolView
                          name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
                          size={17}
                          tintColor="#FF7187"
                        />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )
          ) : (
            <>
              <ResourcingChartContent
                visibleChartIds={visibleDefaultCharts}
                onDelete={deleteDefaultChart}
              />
              {addedCharts.map((chart) => (
                <ChartCard
                  key={chart.instanceId}
                  title={chart.title}
                  onDelete={() => deleteAddedChart(chart.instanceId)}
                >
                  <CatalogChartPreview type={chart.type} />
                </ChartCard>
              ))}
              {addChartOpen ? (
                <AddChartPanel
                  height={catalogHeight}
                  onLayout={(event) => {
                    catalogOffset.current = event.nativeEvent.layout.y;
                  }}
                  onClose={() => {
                    shouldScrollToCatalog.current = false;
                    setAddChartOpen(false);
                  }}
                  onSelect={addChart}
                />
              ) : null}
            </>
          )}
        </ScrollView>

        {newProjectOpen ? (
          <View style={styles.projectModalOverlay}>
            <BlurView blurMethod="dimezisBlurView" intensity={20} tint="dark" style={styles.projectModalBlur} />
            <View style={styles.projectModal}>
              <Text style={styles.projectModalTitle}>
                {editingProjectId ? 'Edit Resourcing Project' : 'Create Resourcing Project'}
              </Text>

              <View style={styles.projectFormGroup}>
                <Text style={styles.projectFormLabel}>Project Name</Text>
                <TextInput
                  accessibilityLabel="Project Name"
                  autoCapitalize="words"
                  onChangeText={(value) => {
                    setProjectName(value);
                    setProjectError('');
                  }}
                  placeholder="e.g. Enterprise Search Rollout"
                  placeholderTextColor="#596071"
                  style={styles.projectNameInput}
                  value={projectName}
                />
              </View>

              <View style={styles.projectDateRow}>
                <ProjectDateField
                  label="Start Date"
                  value={startDate}
                  onChange={(value) => {
                    setStartDate(value);
                    setProjectError('');
                  }}
                />
                <ProjectDateField
                  label="End Date"
                  value={endDate}
                  minimumDate={startDate}
                  onChange={(value) => {
                    setEndDate(value);
                    setProjectError('');
                  }}
                />
              </View>
              {projectError ? <Text style={styles.projectFormError}>{projectError}</Text> : null}

              <View style={styles.projectModalActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={closeNewProject}
                  style={styles.projectCancelButton}
                >
                  <Text style={styles.projectCancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={createProject}
                  style={styles.projectCreateButton}
                >
                  <Text style={styles.projectCreateText}>
                    {editingProjectId ? 'Save Changes' : 'Create Project'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        <Pressable accessibilityRole="button" accessibilityLabel="Contact support" style={styles.helpButton}>
          <SymbolView
            name={{ ios: 'bubble.left.and.bubble.right.fill', android: 'forum', web: 'forum' }}
            size={24}
            tintColor="#FFFFFF"
          />
        </Pressable>

        <MenuDrawer
          visible={menuOpen}
          onClose={() => setMenuOpen(false)}
          onLogout={onLogout}
          onNavigate={onNavigate}
        />
      </View>
    </SafeAreaView>
  );
}
