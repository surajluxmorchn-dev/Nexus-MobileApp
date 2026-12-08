import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import TrackerMenu from '../tracker/tracker-menu';
import KnowledgeMenu from '../knowledge/knowledge-menu';
import { styles } from './menu.styles';

const workItems = [
  { id: 'home', label: 'Home', icon: 'house', androidIcon: 'home' },
  { id: 'inbox', label: 'Inbox', icon: 'tray', androidIcon: 'inbox' },
  { id: 'tasks', label: 'My tasks', icon: 'checkmark.square', androidIcon: 'task_alt' },
  { id: 'portfolios', label: 'Portfolios', icon: 'square.grid.2x2', androidIcon: 'dashboard' },
];

const navigationItems = [
  { id: 'work', label: 'Work', icon: 'briefcase', androidIcon: 'work' },
  { id: 'tracker', label: 'Tracker', icon: 'scope', androidIcon: 'track_changes' },
  { id: 'knowledge', label: 'Knowledge', icon: 'books.vertical', androidIcon: 'menu_book' },
  { id: 'people', label: 'People', icon: 'person.2', androidIcon: 'people' },
];

const peopleItems = [
  { id: 'members', label: 'Members', icon: 'person.2', androidIcon: 'people' },
  { id: 'teams', label: 'Teams & Squads', icon: 'person.3', androidIcon: 'groups' },
  { id: 'invitations', label: 'Invitations', icon: 'envelope', androidIcon: 'mail' },
];

const accountItems = [
  { id: 'setting', label: 'Setting', icon: 'gearshape', androidIcon: 'settings' },
  { id: 'integrate', label: 'Integrate', icon: 'square.stack.3d.up', androidIcon: 'extension' },
];
function DrawerRow({
  label,
  icon,
  androidIcon,
  onPress,
  accessibilityLabel,
  showChevron = true,
  expanded = false,
  active = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={showChevron ? { expanded, selected: active } : active ? { selected: true } : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        active && styles.rowActive,
        pressed && styles.rowPressed,
      ]}
    >
      <SymbolView
        name={{ ios: icon, android: androidIcon, web: androidIcon }}
        size={25}
        tintColor="#F7F7F9"
      />
      <Text style={styles.rowLabel}>{label}</Text>
      {showChevron ? (
        <SymbolView
          name={
            expanded
              ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
              : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }
          }
          size={18}
          tintColor="#F7F7F9"
        />
      ) : null}
    </Pressable>
  );
}

function SubmenuRow({ item, onPress, selected = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.submenuRow,
        selected && styles.submenuRowSelected,
        pressed && styles.submenuRowPressed,
      ]}
    >
      <SymbolView
        name={{
          ios: item.icon,
          android: item.androidIcon,
          web: item.androidIcon,
        }}
        size={23}
        tintColor="#C4C4C8"
      />
      <Text style={styles.submenuLabel}>{item.label}</Text>
    </Pressable>
  );
}

export default function MenuDrawer({ visible, onClose, onLogout, onNavigate }) {
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState(null);
  const [expandedSection, setExpandedSection] = useState("work");
  const navigationLocked = useRef(false);
  const wasVisible = useRef(false);

  useEffect(() => {
    if (visible && !wasVisible.current) navigationLocked.current = false;
    wasVisible.current = visible;
  }, [visible]);

  useEffect(() => {
    if (!visible || Platform.OS === 'web') return undefined;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });

    return () => subscription.remove();
  }, [onClose, visible]);

  if (!visible) return null;

  const navigate = (destination) => {
    if (navigationLocked.current) return;
    navigationLocked.current = true;
    let handled;
    if (destination === 'work/inbox') {
      router.push('/inbox');
      handled = true;
    } else {
      handled = onNavigate?.(destination);
    }
    if (handled !== false) setSelectedItem(destination);
    onClose();
  };

  return (
    <View style={styles.overlay}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close navigation menu"
        onPress={onClose}
        style={styles.scrim}
      />
      <ScrollView
        accessibilityLabel="Nexus navigation"
        style={styles.drawer}
        contentContainerStyle={styles.drawerContent}
        showsVerticalScrollIndicator={false}
      >
        <View>
          {navigationItems.map((item) => {
            const expanded = expandedSection === item.id;

            if (item.id === "tracker") {
              return (
                <TrackerMenu
                  key={item.id}
                  expanded={expanded}
                  selectedItem={selectedItem}
                  onToggle={() => setExpandedSection(expanded ? null : item.id)}
                  onNavigate={navigate}
                />
              );
            }

            if (item.id === 'knowledge') {
              return (
                <KnowledgeMenu
                  key={item.id}
                  expanded={expanded}
                  onToggle={() => setExpandedSection(expanded ? null : item.id)}
                  onNavigate={navigate}
                />
              );
            }

            if (item.id === "people") {
              return (
                <View key={item.id}>
                  <DrawerRow
                    {...item}
                    expanded={expanded}
                    active={expanded}
                    onPress={() => {
                      setExpandedSection(expanded ? null : "people");
                    }}
                  />

                  {expanded ? (
                    <View style={styles.submenu}>
                      {peopleItems.map((peopleItem) => (
                        <SubmenuRow
                          key={peopleItem.id}
                          item={peopleItem}
                          selected={selectedItem === `people?tab=${peopleItem.id}`}
                          onPress={() =>
                            navigate(`people?tab=${peopleItem.id}`)
                          }
                        />
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            }

            return (
              <View key={item.id}>
                <DrawerRow
                  {...item}
                  expanded={expanded}
                  active={selectedItem === item.id || selectedItem?.startsWith(`${item.id}/`)}
                  onPress={() => {
                    if (item.id === "work") {
                      setExpandedSection(expanded ? null : item.id);
                    } else {
                      navigate(item.id);
                    }
                  }}
                />

                {item.id === "work" && expanded ? (
                  <View style={styles.submenu}>
                    {workItems.map((workItem) => (
                      <SubmenuRow
                        key={workItem.id}
                        item={workItem}
                        onPress={() => navigate(`work/${workItem.id}`)}
                        selected={selectedItem === `work/${workItem.id}`}
                      />
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
        <View style={styles.accountSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Jagadeep profile"
            onPress={() => navigate('profile')}
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>J</Text>
            </View>
            <Text style={styles.rowLabel}>Jagadeep</Text>
            <View style={styles.rowEndSpacer} />
          </Pressable>
          {accountItems.map((item) => (
            <DrawerRow
              key={item.id}
              {...item}
              showChevron={false}
              active={selectedItem === item.id}
              onPress={() => navigate(item.id)}
            />
          ))}
          <DrawerRow
            label="Log Out"
            icon="rectangle.portrait.and.arrow.right"
            androidIcon="logout"
            accessibilityLabel="Log out"
            showChevron={false}
            onPress={() => {
              if (navigationLocked.current) return;
              navigationLocked.current = true;
              onClose();
              onLogout?.();
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
