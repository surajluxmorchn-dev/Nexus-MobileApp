import { SymbolView } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';
import { styles } from './knowledge-menu.styles';

const meetingSections = [
  { label: 'All Meetings', icon: 'calendar', androidIcon: 'calendar_month', id: 'all-meetings' },
  { label: 'Upcoming', icon: 'calendar.badge.clock', androidIcon: 'event', id: 'upcoming-meetings' },
  { label: 'Recent Meetings', icon: 'clock.arrow.circlepath', androidIcon: 'history', id: 'recent-meetings' },
];

export default function KnowledgeMenu({ expanded, onToggle, onNavigate }) {
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Knowledge"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [styles.row, expanded && styles.rowActive, pressed && styles.rowPressed]}
      >
        <SymbolView
          name={{ ios: 'text.book.closed', android: 'tips_and_updates', web: 'tips_and_updates' }}
          size={25}
          tintColor="#F7F7F9"
        />
        <Text style={styles.rowLabel}>Knowledge</Text>
        <SymbolView
          name={expanded
            ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
            : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          size={18}
          tintColor="#F7F7F9"
        />
      </Pressable>
      {expanded ? (
        <View style={styles.submenu}>
          {meetingSections.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => onNavigate('knowledge/' + item.id)}
              style={({ pressed }) => [styles.submenuRow, pressed && styles.submenuRowPressed]}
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
