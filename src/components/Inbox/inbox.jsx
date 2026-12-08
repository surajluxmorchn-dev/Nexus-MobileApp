import AsyncStorage from '@react-native-async-storage/async-storage';
import MenuDrawer from '@/components/menu/menu';
import NexusLogo from '@/components/nexus-logo';
import { employees } from '@/components/sidebar/people/people.js';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './inbox.styles';

const INBOX_STORAGE_KEY = 'nexus.inbox.items';
const INBOX_SETTINGS_KEY = 'nexus.inbox.settings';
const PREFERENCES_STORAGE_KEY = 'nexus.inbox.preferences';
const TRASH_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const inboxTabs = ['Inbox', 'Unread', 'Starred', 'Tasks', 'Mentions', 'Trash'];
const defaultNotificationPreferences = {
  taskAlerts: false,
  mentions: false,
  sprintUpdates: false,
  desktopPush: false,
  dailyDigest: false,
};
const notificationPreferenceOptions = [
  { id: 'taskAlerts', title: 'Task & Action Item Alerts', description: 'Get notified when assigned tasks are updated or completed.' },
  { id: 'mentions', title: '@Mentions & Team Tags', description: 'Notify when team members mention you in discussions.' },
  { id: 'sprintUpdates', title: 'Sprint Lifecycle Updates', description: 'Receive alerts when sprints start, complete or change.' },
  { id: 'desktopPush', title: 'Desktop Push Notifications', description: 'Display system browser popups for urgent priority items.' },
  { id: 'dailyDigest', title: 'Daily Digest Summary', description: 'Send an end-of-day summary of all pending action items.' },
];
const itemTypes = [
  { id: 'notification', label: 'General Message' },
  { id: 'task', label: 'Action Item / Task' },
  { id: 'mention', label: 'Team Mention' },
];
const emptyDraft = { to: '', recipientEmail: '', title: '', message: '', tags: '', type: 'notification' };

function readStoredItems(value) {
  if (!value) return [];
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed) || parsed.some((item) => (
    !item
    || typeof item.id !== 'string'
    || typeof item.title !== 'string'
    || typeof item.message !== 'string'
    || !itemTypes.some((type) => type.id === item.type)
    || !Array.isArray(item.tags)
    || !item.tags.every((tag) => typeof tag === 'string')
  ))) {
    throw new Error('Saved Inbox data is invalid.');
  }
  return parsed;
}

function removeExpiredTrash(items, now = Date.now()) {
  let changed = false;
  const retainedItems = [];

  items.forEach((item) => {
    if (!item.trashed) {
      retainedItems.push(item);
      return;
    }

    const trashedAt = Date.parse(item.trashedAt || '');
    if (!Number.isFinite(trashedAt)) {
      changed = true;
      retainedItems.push({ ...item, trashedAt: new Date(now).toISOString() });
      return;
    }

    if (now - trashedAt >= TRASH_RETENTION_MS) {
      changed = true;
      return;
    }

    retainedItems.push(item);
  });

  return { items: retainedItems, changed };
}

function matchesTab(item, tab) {
  if (tab === 'Trash') return item.trashed;
  if (item.trashed) return false;
  if (tab === 'Unread') return !item.read;
  if (tab === 'Starred') return item.starred;
  if (tab === 'Tasks') return item.type === 'task';
  if (tab === 'Mentions') return item.type === 'mention';
  return true;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function InboxScreen({ onLogout }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Inbox');
  const [search, setSearch] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [sortNewestFirst, setSortNewestFirst] = useState(true);
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [modal, setModal] = useState(null);
  const [draft, setDraft] = useState(emptyDraft);
  const [draftError, setDraftError] = useState('');
  const [recipientSearch, setRecipientSearch] = useState('');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);
  const [notificationPreferences, setNotificationPreferences] = useState(defaultNotificationPreferences);
  const [savedNotificationPreferences, setSavedNotificationPreferences] = useState(defaultNotificationPreferences);
  const [preferencesLoading, setPreferencesLoading] = useState(false);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [preferencesFeedback, setPreferencesFeedback] = useState('');
  const [confirmClearTrash, setConfirmClearTrash] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bellVisible, setBellVisible] = useState(false);
  const searchInputRef = useRef(null);
  const mountedRef = useRef(false);

  const loadInbox = useCallback(async (showLoading = false) => {
    if (showLoading && mountedRef.current) setLoading(true);
    try {
      const [savedItems, savedSettings] = await Promise.all([
        AsyncStorage.getItem(INBOX_STORAGE_KEY),
        AsyncStorage.getItem(INBOX_SETTINGS_KEY),
      ]);
      const { items: storedItems, changed } = removeExpiredTrash(readStoredItems(savedItems));
      const storedSettings = savedSettings ? JSON.parse(savedSettings) : {};
      if (storedSettings.sortOrder && !['newest', 'oldest'].includes(storedSettings.sortOrder)) {
        throw new Error('Saved Inbox settings are invalid.');
      }
      if (changed) {
        await AsyncStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(storedItems));
      }
      if (mountedRef.current) {
        setItems(storedItems);
        setSortNewestFirst(storedSettings.sortOrder !== 'oldest');
        setSelectedIds([]);
        setFeedback('');
      }
    } catch (error) {
      if (mountedRef.current) setFeedback(error instanceof Error ? error.message : 'Unable to load Inbox.');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    Promise.resolve().then(() => loadInbox());
    return () => {
      mountedRef.current = false;
    };
  }, [loadInbox]);

  const persistItems = async (nextItems) => {
    setSaving(true);
    try {
      await AsyncStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(nextItems));
      setItems(nextItems);
      setSelectedIds([]);
      setFeedback('');
      return true;
    } catch {
      setFeedback('Unable to save Inbox changes on this device.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const persistSortOrder = async (newestFirst) => {
    try {
      const sortOrder = newestFirst ? 'newest' : 'oldest';
      await AsyncStorage.setItem(INBOX_SETTINGS_KEY, JSON.stringify({ sortOrder }));
      setSortNewestFirst(newestFirst);
      setFeedback('');
    } catch {
      setFeedback('Unable to save Inbox settings on this device.');
    }
  };

  const openNotificationPreferences = async () => {
    setModal('preferences');
    setPreferencesLoading(true);
    setPreferencesFeedback('');
    try {
      const stored = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : {};
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Saved notification preferences are invalid.');
      }
      const loaded = { ...defaultNotificationPreferences, ...parsed };
      if (Object.keys(defaultNotificationPreferences).some((key) => typeof loaded[key] !== 'boolean')) {
        throw new Error('Saved notification preferences are invalid.');
      }
      setNotificationPreferences(loaded);
      setSavedNotificationPreferences(loaded);
    } catch (error) {
      setPreferencesFeedback(error instanceof Error ? error.message : 'Unable to load notification preferences.');
    } finally {
      setPreferencesLoading(false);
    }
  };

  const saveNotificationPreferences = async () => {
    setPreferencesSaving(true);
    try {
      await AsyncStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(notificationPreferences));
      setSavedNotificationPreferences(notificationPreferences);
      setPreferencesFeedback('');
      setModal(null);
    } catch {
      setPreferencesFeedback('Unable to save notification preferences on this device.');
    } finally {
      setPreferencesSaving(false);
    }
  };

  const cancelNotificationPreferences = () => {
    setNotificationPreferences(savedNotificationPreferences);
    setPreferencesFeedback('');
    setModal(null);
  };

  const refreshInbox = async () => {
    if (loading || saving || refreshing) return;
    setRefreshing(true);
    const startedAt = Date.now();
    await loadInbox(true);
    const remainingPulse = Math.max(0, 500 - (Date.now() - startedAt));
    if (remainingPulse) {
      await new Promise((resolve) => setTimeout(resolve, remainingPulse));
    }
    if (mountedRef.current) setRefreshing(false);
  };

  const navigate = (destination) => {
    if (destination === 'work/inbox') return true;
    if (destination === 'work/home') {
      router.replace('/dashboard');
      return true;
    }
    if (destination === 'tracker/reporting' || destination === 'tracker/resourcing') {
      router.push(`/${destination}`);
      return true;
    }
    if (destination.startsWith('goals/')) {
      router.push(`/${destination}`);
      return true;
    }
    if (destination === 'knowledge') {
      router.push('/knowledge/all-meetings');
      return true;
    }
    if (destination.startsWith('knowledge/') || destination === 'people' || destination.startsWith('people?tab=')) {
      router.push(`/${destination}`);
      return true;
    }
    if (destination === 'profile') {
      router.push('/profile');
      return true;
    }
    if (destination === 'setting') {
      router.push('/general-settings');
      return true;
    }
    return false;
  };

  const normalizedSearch = search.trim().toLowerCase();
  const matchingEmployees = recipientSearch.trim()
    ? employees.filter((person) => (
      person.name.toLowerCase().includes(recipientSearch.trim().toLowerCase())
      || person.email.toLowerCase().includes(recipientSearch.trim().toLowerCase())
    )).slice(0, 5)
    : [];
  const visibleItems = items
    .filter((item) => matchesTab(item, activeTab))
    .filter((item) => {
      if (!normalizedSearch) return true;
      const searchableText = [item.title, item.message, item.type, item.recipient, ...(item.tags || [])]
        .join(' ')
        .toLowerCase();
      return searchableText.includes(normalizedSearch);
    })
    .sort((first, second) => {
      const difference = new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
      return sortNewestFirst ? difference : -difference;
    });
  const unreadCount = items.filter((item) => !item.read && !item.trashed).length;
  const allMessagesRead = items.some((item) => !item.trashed) && unreadCount === 0;
  const selectedVisibleCount = visibleItems.filter((item) => selectedIds.includes(item.id)).length;
  const allVisibleSelected = visibleItems.length > 0 && selectedVisibleCount === visibleItems.length;
  const listTitle = activeTab === 'Inbox' ? 'All Notification' : `${activeTab} Notifications`;

  const updateItem = async (id, updates) => {
    const nextItems = items.map((item) => (item.id === id ? { ...item, ...updates } : item));
    await persistItems(nextItems);
  };

  const toggleSelectAll = () => {
    setSelectedIds(allVisibleSelected ? [] : visibleItems.map((item) => item.id));
  };

  const markVisibleRead = async () => {
    const selected = new Set(selectedIds);
    const nextItems = items.map((item) => {
      const shouldMark = selected.size > 0
        ? selected.has(item.id)
        : visibleItems.some((visibleItem) => visibleItem.id === item.id);
      return shouldMark ? { ...item, read: true } : item;
    });
    await persistItems(nextItems);
  };

  const createItem = async () => {
    const title = draft.title.trim();
    const recipient = (draft.recipientEmail || draft.to).trim();
    if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      setDraftError('Choose a member or enter a valid email address.');
      return;
    }
    if (!title) {
      setDraftError('Enter a subject before sending.');
      return;
    }
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      recipient,
      message: draft.message.trim(),
      tags: draft.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      type: draft.type,
      createdAt: new Date().toISOString(),
      read: false,
      starred: false,
      trashed: false,
    };
    const saved = await persistItems([item, ...items]);
    if (saved) {
      setDraft(emptyDraft);
      setDraftError('');
      setRecipientSearch('');
      setTypeDropdownOpen(false);
      setActiveTab('Inbox');
      setModal(null);
    } else {
      setDraftError('Unable to save this item on your device.');
    }
  };

  const discardNewItem = () => {
    setDraft(emptyDraft);
    setDraftError('');
    setRecipientSearch('');
    setTypeDropdownOpen(false);
    setModal(null);
  };

  const clearTrash = async () => {
    const saved = await persistItems(items.filter((item) => !item.trashed));
    if (saved) {
      setConfirmClearTrash(false);
      setModal(null);
    }
  };

  const permanentlyDeleteItem = async () => {
    const saved = await persistItems(items.filter((item) => item.id !== deleteTarget));
    if (saved) setDeleteTarget(null);
  };

  const toggleBell = () => {
    setBellVisible((visible) => !visible);
    setMenuVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View style={styles.brand}>
          <NexusLogo size={29} />
          <Text style={styles.brandName}>NEXUS</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Search inbox"
            onPress={() => searchInputRef.current?.focus()}
            style={styles.headerIcon}
          >
            <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={20} tintColor="#F4F5FA" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={bellVisible ? 'Close notifications' : `Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            accessibilityState={{ expanded: bellVisible }}
            onPress={toggleBell}
            style={styles.headerIcon}
          >
            <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={20} tintColor="#F4F5FA" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={menuVisible ? 'Close menu' : 'Open menu'}
            accessibilityState={{ expanded: menuVisible }}
            onPress={() => {
              setBellVisible(false);
              setMenuVisible((visible) => !visible);
            }}
            style={styles.headerIcon}
          >
            <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={22} tintColor="#F4F5FA" />
          </Pressable>
        </View>
      </View>

      {bellVisible ? (
        <View style={styles.bellPanel}>
          <Text style={styles.bellTitle}>Notifications</Text>
          <Text style={styles.bellCopy}>
            {unreadCount ? `${unreadCount} unread item${unreadCount === 1 ? '' : 's'} in your Inbox.` : 'You’re all caught up.'}
          </Text>
          {unreadCount ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setActiveTab('Unread');
                setBellVisible(false);
              }}
            >
              <Text style={styles.bellLink}>View unread</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={styles.pageHeading}>
        <View style={styles.inboxIcon}>
          <SymbolView name={{ ios: 'tray', android: 'inbox', web: 'inbox' }} size={20} tintColor="#AAB8FF" />
        </View>
        <View style={styles.headingCopy}>
          <Text style={styles.title}>Inbox</Text>
          <Text style={styles.subtitle}>{unreadCount ? `${unreadCount} unread` : 'All caught up'}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Create new Inbox item" onPress={() => { setFeedback(''); setDraftError(''); setModal('new'); }} style={styles.newButton}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={16} tintColor="#FFFFFF" />
          <Text style={styles.newButtonText}>New</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={refreshing ? 'Refreshing inbox' : 'Refresh inbox'}
          accessibilityState={{ busy: refreshing }}
          disabled={loading || saving || refreshing}
          onPress={refreshInbox}
          style={[styles.squareButton, refreshing && styles.refreshingButton]}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color="#48D597" />
          ) : loading ? (
            <ActivityIndicator size="small" color="#E3E6F2" />
          ) : (
            <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={18} tintColor="#E3E6F2" />
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={allMessagesRead ? 'All messages read' : 'Mark visible items as read'}
          accessibilityState={{ selected: allMessagesRead }}
          disabled={saving || visibleItems.length === 0}
          onPress={markVisibleRead}
          style={[styles.squareButton, allMessagesRead && styles.allMessagesReadButton]}
        >
          <SymbolView
            name={{ ios: 'checkmark', android: 'done_all', web: 'done_all' }}
            size={18}
            tintColor={allMessagesRead ? '#62A1FF' : '#E3E6F2'}
          />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Notification preferences" onPress={openNotificationPreferences} style={styles.squareButton}>
          <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} size={18} tintColor="#E3E6F2" />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsScroll}
        contentContainerStyle={styles.tabs}
      >
        {inboxTabs.map((tab) => (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab }}
            onPress={() => {
              setSelectedIds([]);
              setActiveTab(tab);
            }}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.searchBox}>
        <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={17} tintColor="#A5A9B8" />
        <TextInput
          ref={searchInputRef}
          accessibilityLabel="Search notifications, tasks, and tags"
          value={search}
          onChangeText={setSearch}
          placeholder="Search notifications,tasks,tags..."
          placeholderTextColor="#8F94A6"
          returnKeyType="search"
          style={styles.searchInput}
        />
        {search.length > 0 ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch('')}>
            <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} size={18} tintColor="#A5A9B8" />
          </Pressable>
        ) : null}
      </View>

      {!!feedback ? <Text accessibilityRole="alert" style={styles.feedback}>{feedback}</Text> : null}

      <View style={styles.listHeader}>
        <View style={styles.listHeadingLeft}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: allVisibleSelected }} onPress={toggleSelectAll} style={styles.checkboxButton}>
            <View style={[styles.checkbox, allVisibleSelected && styles.checkboxSelected]}>
              {allVisibleSelected ? <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={10} tintColor="#FFFFFF" /> : null}
            </View>
          </Pressable>
          <Text style={styles.listTitle}>{listTitle}</Text>
          <Text style={styles.itemCount}>{visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort ${sortNewestFirst ? 'newest' : 'oldest'} first`}
          onPress={() => persistSortOrder(!sortNewestFirst)}
          style={styles.sortButton}
        >
          <SymbolView name={{ ios: 'arrow.up.arrow.down', android: 'sort', web: 'sort' }} size={13} tintColor="#C5C9D6" />
          <Text style={styles.sortText}>{sortNewestFirst ? 'Newest' : 'Oldest'}</Text>
        </Pressable>
      </View>

      {activeTab === 'Trash' ? (
        <View style={styles.trashNotice}>
          <SymbolView name={{ ios: 'clock', android: 'schedule', web: 'schedule' }} size={13} tintColor="#C4B84F" />
          <Text style={styles.trashNoticeText}>Messages in Trash for more than 30 days are automatically deleted forever.</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator color="#818CFF" />
        </View>
      ) : visibleItems.length ? (
        <ScrollView style={styles.messageList} contentContainerStyle={styles.messageListContent}>
          {visibleItems.map((item) => (
            <View key={item.id} style={[styles.messageCard, !item.read && styles.unreadCard]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel={`Select ${item.title}`}
                accessibilityState={{ checked: selectedIds.includes(item.id) }}
                onPress={() => setSelectedIds((ids) => (ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id]))}
                style={styles.messageCheck}
              >
                <View style={[styles.checkbox, selectedIds.includes(item.id) && styles.checkboxSelected]}>
                  {selectedIds.includes(item.id) ? <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={10} tintColor="#FFFFFF" /> : null}
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.read ? 'Mark unread' : 'Mark read'}: ${item.title}`}
                onPress={() => updateItem(item.id, { read: !item.read })}
                style={styles.messageCopy}
              >
                <View style={styles.messageTitleRow}>
                  <Text numberOfLines={1} style={[styles.messageTitle, !item.read && styles.unreadTitle]}>{item.title}</Text>
                  <Text style={styles.messageDate}>{formatDate(item.createdAt)}</Text>
                </View>
                {!!item.recipient ? <Text numberOfLines={1} style={styles.messageRecipient}>To: {item.recipient}</Text> : null}
                {!!item.message ? <Text numberOfLines={3} style={styles.messageBody}>{item.message}</Text> : null}
                <View style={styles.messageMeta}>
                  <Text style={styles.messageType}>{itemTypes.find((type) => type.id === item.type)?.label || 'Notification'}</Text>
                  {(item.tags || []).map((tag) => <Text key={tag} style={styles.messageTag}>{tag}</Text>)}
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.starred ? 'Remove star' : 'Star item'}
                onPress={() => updateItem(item.id, { starred: !item.starred })}
                style={styles.itemAction}
              >
                <SymbolView name={{ ios: item.starred ? 'star.fill' : 'star', android: item.starred ? 'star' : 'star_outline', web: item.starred ? 'star' : 'star_outline' }} size={17} tintColor={item.starred ? '#F3C969' : '#AAB0C2'} />
              </Pressable>
              {item.trashed ? (
                <>
                  <Pressable accessibilityRole="button" accessibilityLabel="Restore item" onPress={() => updateItem(item.id, { trashed: false, trashedAt: null })} style={styles.itemAction}>
                    <SymbolView name={{ ios: 'arrow.uturn.backward', android: 'restore_from_trash', web: 'restore_from_trash' }} size={17} tintColor="#AAB0C2" />
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Delete permanently" onPress={() => setDeleteTarget(item.id)} style={styles.itemAction}>
                    <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} size={17} tintColor="#E18B91" />
                  </Pressable>
                </>
              ) : (
                <Pressable accessibilityRole="button" accessibilityLabel="Move to trash" onPress={() => updateItem(item.id, { trashed: true, trashedAt: new Date().toISOString() })} style={styles.itemAction}>
                  <SymbolView name={{ ios: 'trash', android: 'delete', web: 'delete' }} size={17} tintColor="#AAB0C2" />
                </Pressable>
              )}
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <SymbolView name={{ ios: 'ellipsis.bubble.fill', android: 'chat', web: 'chat' }} size={30} tintColor="#737989" />
          </View>
          <Text style={styles.emptyTitle}>{normalizedSearch ? 'No matching items' : 'No messages found'}</Text>
          <Text style={styles.emptyCopy}>
            {activeTab === 'Trash'
              ? 'Deleted items will appear here. You can restore them or remove them permanently.'
              : normalizedSearch
                ? 'Try another search term or clear your search.'
                : 'This folder is currently clear. New Inbox items will appear here.'}
          </Text>
        </View>
      )}

      <Modal visible={modal === 'new'} transparent animationType="fade" onRequestClose={discardNewItem}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close create item dialog" onPress={discardNewItem} style={styles.modalBackdrop} />
          <View style={styles.newModalCard}>
            <View style={styles.newModalHeader}>
              <Text style={styles.modalTitle}>New Notification / Message</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close notification form" onPress={discardNewItem} hitSlop={8}>
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={17} tintColor="#AEB3C5" />
              </Pressable>
            </View>
            <ScrollView
              style={styles.newFormScroll}
              contentContainerStyle={styles.newFormContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {!!feedback ? <Text style={styles.modalFeedback}>{feedback}</Text> : null}
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>To:</Text>
                <View style={styles.formControl}>
                  <TextInput
                    accessibilityLabel="Recipient name or email"
                    value={recipientSearch}
                    onChangeText={(value) => {
                      setRecipientSearch(value);
                      setDraft((current) => ({ ...current, to: value, recipientEmail: '' }));
                      setDraftError('');
                    }}
                    placeholder="Search members by name or email"
                    placeholderTextColor="#777C89"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.formInput}
                  />
                  {matchingEmployees.length > 0 ? (
                    <View style={styles.memberSuggestions}>
                      {matchingEmployees.map((person) => (
                        <Pressable
                          key={person.id}
                          accessibilityRole="button"
                          onPress={() => {
                            setRecipientSearch(`${person.name} <${person.email}>`);
                            setDraft((current) => ({ ...current, to: person.email, recipientEmail: person.email }));
                            setDraftError('');
                          }}
                          style={styles.memberSuggestion}
                        >
                          <Text style={styles.memberName}>{person.name}</Text>
                          <Text style={styles.memberEmail}>{person.email}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Subject:</Text>
                <TextInput
                  accessibilityLabel="Notification subject"
                  value={draft.title}
                  onChangeText={(title) => {
                    setDraft((current) => ({ ...current, title }));
                    setDraftError('');
                  }}
                  placeholder="Enter a subject"
                  placeholderTextColor="#777C89"
                  style={styles.formInput}
                />
              </View>
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Type:</Text>
                <View style={styles.formControl}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Choose notification type"
                    accessibilityState={{ expanded: typeDropdownOpen }}
                    onPress={() => setTypeDropdownOpen((open) => !open)}
                    style={styles.typeDropdown}
                  >
                    <Text style={styles.typeDropdownText}>{itemTypes.find((type) => type.id === draft.type)?.label}</Text>
                    <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={17} tintColor="#F4F5FA" />
                  </Pressable>
                  {typeDropdownOpen ? (
                    <View style={styles.typeDropdownOptions}>
                      {itemTypes.map((type) => (
                        <Pressable
                          key={type.id}
                          accessibilityRole="menuitem"
                          onPress={() => {
                            setDraft((current) => ({ ...current, type: type.id }));
                            setTypeDropdownOpen(false);
                          }}
                          style={styles.typeDropdownOption}
                        >
                          <Text style={styles.typeDropdownText}>{type.label}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={styles.formRow}>
                <Text style={styles.formLabel}>Tags:</Text>
                <TextInput
                  accessibilityLabel="Notification tags"
                  value={draft.tags}
                  onChangeText={(tags) => setDraft((current) => ({ ...current, tags }))}
                  placeholder="Comma separated: Sprint, Devops, Frontend"
                  placeholderTextColor="#777C89"
                  style={styles.formInput}
                />
              </View>
              <Text style={styles.contentLabel}>Message Content:</Text>
              <TextInput
                accessibilityLabel="Message content"
                value={draft.message}
                onChangeText={(message) => setDraft((current) => ({ ...current, message }))}
                placeholder="Compose your message or notification details here..."
                placeholderTextColor="#777C89"
                multiline
                textAlignVertical="top"
                style={styles.messageContentInput}
              />
              {!!draftError ? <Text style={styles.modalFeedback}>{draftError}</Text> : null}
            </ScrollView>
            <View style={styles.newModalActions}>
              <Pressable accessibilityRole="button" onPress={discardNewItem} style={styles.discardButton}>
                <Text style={styles.discardButtonText}>Discard</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={saving} onPress={createItem} style={styles.sendButton}>
                <SymbolView name={{ ios: 'paperplane', android: 'send', web: 'send' }} size={15} tintColor="#FFFFFF" />
                <Text style={styles.sendButtonText}>{saving ? 'Sending…' : 'Send Notification'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={modal === 'preferences'} transparent animationType="fade" onRequestClose={cancelNotificationPreferences}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel notification preferences" onPress={cancelNotificationPreferences} style={styles.modalBackdrop} />
          <View style={styles.preferencesModalCard}>
            <View style={styles.preferencesHeader}>
              <Text style={styles.preferencesTitle}>Notification Preferences</Text>
            </View>
            <ScrollView
              style={styles.preferencesScroll}
              contentContainerStyle={styles.preferencesContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.preferencesDescription}>
                Configure your alert preferences and database synchronization settings.
              </Text>
              {preferencesLoading ? (
                <View style={styles.preferencesLoading}>
                  <ActivityIndicator size="small" color="#818CFF" />
                </View>
              ) : null}
              {notificationPreferenceOptions.map((preference) => (
                <View key={preference.id} style={styles.preferenceRow}>
                  <View style={styles.preferenceCopy}>
                    <Text style={styles.preferenceTitle}>{preference.title}</Text>
                    <Text style={styles.preferenceDescription}>{preference.description}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="switch"
                    accessibilityLabel={preference.title}
                    accessibilityState={{ checked: notificationPreferences[preference.id], disabled: preferencesLoading || preferencesSaving }}
                    disabled={preferencesLoading || preferencesSaving}
                    onPress={() => setNotificationPreferences((current) => ({
                      ...current,
                      [preference.id]: !current[preference.id],
                    }))}
                    style={styles.preferenceSwitchButton}
                  >
                    <View style={[styles.preferenceSwitchTrack, notificationPreferences[preference.id] && styles.preferenceSwitchTrackOn]}>
                      <View style={[styles.preferenceSwitchThumb, notificationPreferences[preference.id] && styles.preferenceSwitchThumbOn]} />
                    </View>
                  </Pressable>
                </View>
              ))}
              {!!preferencesFeedback ? <Text accessibilityRole="alert" style={styles.modalFeedback}>{preferencesFeedback}</Text> : null}
              <Pressable accessibilityRole="button" onPress={() => setModal('settings')} style={styles.moreSettingsLink}>
                <Text style={styles.moreSettingsText}>Inbox sorting and trash settings</Text>
              </Pressable>
            </ScrollView>
            <View style={styles.preferencesActions}>
              <Pressable accessibilityRole="button" disabled={preferencesSaving} onPress={cancelNotificationPreferences} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={preferencesLoading || preferencesSaving} onPress={saveNotificationPreferences} style={styles.preferencesSaveButton}>
                <Text style={styles.preferencesSaveText}>{preferencesSaving ? 'Saving…' : 'Save Preferences'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={modal === 'settings'} transparent animationType="fade" onRequestClose={() => { setModal('preferences'); setConfirmClearTrash(false); }}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to notification preferences" onPress={() => { setModal('preferences'); setConfirmClearTrash(false); }} style={styles.modalBackdrop} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Inbox settings</Text>
            {!!feedback ? <Text style={styles.modalFeedback}>{feedback}</Text> : null}
            <Text style={styles.fieldLabel}>Default sort order</Text>
            <View style={styles.typeOptions}>
              <Pressable accessibilityRole="radio" accessibilityState={{ selected: sortNewestFirst }} onPress={() => persistSortOrder(true)} style={[styles.typeOption, sortNewestFirst && styles.typeOptionSelected]}>
                <Text style={[styles.typeOptionText, sortNewestFirst && styles.typeOptionTextSelected]}>Newest first</Text>
              </Pressable>
              <Pressable accessibilityRole="radio" accessibilityState={{ selected: !sortNewestFirst }} onPress={() => persistSortOrder(false)} style={[styles.typeOption, !sortNewestFirst && styles.typeOptionSelected]}>
                <Text style={[styles.typeOptionText, !sortNewestFirst && styles.typeOptionTextSelected]}>Oldest first</Text>
              </Pressable>
            </View>
            {confirmClearTrash ? (
              <View style={styles.confirmBox}>
                <Text style={styles.confirmText}>Permanently delete all items in Trash?</Text>
                <View style={styles.modalActions}>
                  <Pressable accessibilityRole="button" onPress={() => setConfirmClearTrash(false)} style={styles.cancelButton}><Text style={styles.cancelButtonText}>Cancel</Text></Pressable>
                  <Pressable accessibilityRole="button" disabled={saving} onPress={clearTrash} style={styles.deleteButton}><Text style={styles.saveButtonText}>{saving ? 'Deleting…' : 'Delete all'}</Text></Pressable>
                </View>
              </View>
            ) : (
              <Pressable accessibilityRole="button" disabled={saving || !items.some((item) => item.trashed)} onPress={() => setConfirmClearTrash(true)} style={[styles.clearTrashButton, !items.some((item) => item.trashed) && styles.disabledButton]}>
                <Text style={styles.clearTrashText}>Clear Trash</Text>
              </Pressable>
            )}
            <View style={styles.modalActions}>
              <Pressable accessibilityRole="button" onPress={() => { setModal('preferences'); setConfirmClearTrash(false); }} style={styles.cancelButton}><Text style={styles.cancelButtonText}>Back</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={deleteTarget !== null} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cancel permanent deletion" onPress={() => setDeleteTarget(null)} style={styles.modalBackdrop} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete permanently?</Text>
            {!!feedback ? <Text style={styles.modalFeedback}>{feedback}</Text> : null}
            <Text style={styles.confirmText}>This item will be removed from this device and cannot be restored.</Text>
            <View style={styles.modalActions}>
              <Pressable accessibilityRole="button" onPress={() => setDeleteTarget(null)} style={styles.cancelButton}><Text style={styles.cancelButtonText}>Cancel</Text></Pressable>
              <Pressable accessibilityRole="button" disabled={saving} onPress={permanentlyDeleteItem} style={styles.deleteButton}><Text style={styles.saveButtonText}>{saving ? 'Deleting…' : 'Delete'}</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <MenuDrawer
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onLogout={onLogout}
        onNavigate={navigate}
      />
    </SafeAreaView>
  );
}
