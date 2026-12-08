import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from './goals-menu.styles';

const goalItems = [
  { label: 'My Goals', icon: 'person.crop.circle', androidIcon: 'account_circle', id: 'my-goals' },
  { label: 'Team Goals', icon: 'person.2', androidIcon: 'groups', id: 'team-goals' },
  { label: 'Strategy Map', icon: 'map', androidIcon: 'map', id: 'strategy-map' },
];

export default function GoalsMenu({ onNavigate }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Goals"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((isExpanded) => !isExpanded)}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <SymbolView
          name={{ ios: 'triangle', android: 'change_history', web: 'change_history' }}
          size={17}
          tintColor="#C4C4C8"
        />
        <Text style={styles.label}>Goals</Text>
        <SymbolView
          name={expanded
            ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
            : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          size={16}
          tintColor="#C4C4C8"
        />
      </Pressable>
      {expanded ? (
        <View>
          {goalItems.map((item) => (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => onNavigate(`goals/${item.id}`)}
              style={({ pressed }) => [styles.goalRow, pressed && styles.rowPressed]}
            >
              <SymbolView
                name={{ ios: item.icon, android: item.androidIcon, web: item.androidIcon }}
                size={16}
                tintColor="#C4C4C8"
              />
              <Text style={styles.goalLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
