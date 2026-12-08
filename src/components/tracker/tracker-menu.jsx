import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from './tracker-menu.styles';

const trackerItems = [
  { id: 'reporting', label: 'Reporting', icon: 'chart.bar', androidIcon: 'analytics' },
  { id: 'resourcing', label: 'Resourcing', icon: 'person.3', androidIcon: 'groups' },
];

const goalItems = [
  { id: 'my-goals', label: 'My Goals', icon: 'person.crop.circle', androidIcon: 'account_circle' },
  { id: 'team-goals', label: 'Team Goals', icon: 'person.2', androidIcon: 'groups' },
  { id: 'strategy-map', label: 'Strategy Map', icon: 'map', androidIcon: 'map' },
];

export default function TrackerMenu({ expanded, selectedItem, onToggle, onNavigate }) {
  const [goalsExpanded, setGoalsExpanded] = useState(false);
  const trackerSelected =
    selectedItem === 'tracker' ||
    selectedItem?.startsWith('tracker/') ||
    selectedItem?.startsWith('goals/');

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tracker"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.row,
          trackerSelected && styles.rowActive,
          pressed && styles.rowPressed,
        ]}
      >
        <SymbolView
          name={{ ios: 'scope', android: 'track_changes', web: 'track_changes' }}
          size={25}
          tintColor="#F7F7F9"
        />
        <Text style={styles.rowLabel}>Tracker</Text>
        <SymbolView
          name={
            expanded
              ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
              : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
          }
          size={18}
          tintColor="#F7F7F9"
        />
      </Pressable>
      {expanded ? (
        <View style={styles.submenu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Goals"
            accessibilityState={{ expanded: goalsExpanded }}
            onPress={() => setGoalsExpanded((isExpanded) => !isExpanded)}
            style={({ pressed }) => [styles.submenuRow, pressed && styles.submenuRowPressed]}
          >
            <SymbolView
              name={{ ios: 'target', android: 'track_changes', web: 'track_changes' }}
              size={17}
              tintColor="#C4C4C8"
            />
            <Text style={styles.submenuLabel}>Goals</Text>
            <SymbolView
              name={goalsExpanded
                ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
                : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
              size={15}
              tintColor="#C4C4C8"
            />
          </Pressable>
          {goalsExpanded ? (
            <View>
              {goalItems.map((item) => (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={() => onNavigate(`goals/${item.id}`)}
                  style={({ pressed }) => [styles.submenuRow, styles.goalRow, pressed && styles.submenuRowPressed]}
                >
                  <SymbolView
                    name={{ ios: item.icon, android: item.androidIcon, web: item.androidIcon }}
                    size={16}
                    tintColor="#C4C4C8"
                  />
                  <Text style={styles.submenuLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          {trackerItems.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => onNavigate(`tracker/${item.id}`)}
              style={({ pressed }) => [
                styles.submenuRow,
                selectedItem === `tracker/${item.id}` && styles.submenuRowSelected,
                pressed && styles.submenuRowPressed,
              ]}
            >
              <SymbolView
                name={{ ios: item.icon, android: item.androidIcon, web: item.androidIcon }}
                size={17}
                tintColor="#C4C4C8"
              />
              <Text style={styles.submenuLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
