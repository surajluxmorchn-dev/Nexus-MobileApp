import MenuDrawer from '@/components/menu/menu';
import NexusLogo from '@/components/nexus-logo';
import { clearAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    BackHandler,
    Platform,
    Pressable,
    ScrollView,
    Switch,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './general-settings.styles';

const NOTIFICATION_STORAGE_KEY = 'nexus.generalSettings.notifications';
const TIMEZONE_STORAGE_KEY = 'nexus.generalSettings.timezone';

const tabs = [
  { id: 'notifications', label: 'Notification settings', ios: 'bell', android: 'notifications' },
  { id: 'timezone', label: 'Timezone', ios: 'globe', android: 'public' },
  { id: 'password', label: 'Password', ios: 'lock', android: 'lock' },
  { id: 'sessions', label: 'Session history', ios: 'checklist', android: 'checklist' },
];

const defaultNotifications = {
  browser: true,
  mentions: true,
  comments: true,
  directMessages: true,
};

const timeZones = [
  { value: 'Asia/Kolkata', label: 'India Standard Time', offset: 'GMT+05:30', region: 'India' },
  { value: 'America/New_York', label: 'Eastern Time', offset: 'GMT-05:00', region: 'United States' },
  { value: 'America/Los_Angeles', label: 'Pacific Time', offset: 'GMT-08:00', region: 'United States' },
  { value: 'Europe/London', label: 'Greenwich Mean Time', offset: 'GMT+00:00', region: 'United Kingdom' },
  { value: 'Europe/Paris', label: 'Central European Time', offset: 'GMT+01:00', region: 'France' },
  { value: 'Asia/Dubai', label: 'Gulf Standard Time', offset: 'GMT+04:00', region: 'United Arab Emirates' },
  { value: 'Asia/Singapore', label: 'Singapore Standard Time', offset: 'GMT+08:00', region: 'Singapore' },
  { value: 'Asia/Tokyo', label: 'Japan Standard Time', offset: 'GMT+09:00', region: 'Japan' },
  { value: 'Australia/Sydney', label: 'Australian Eastern Time', offset: 'GMT+10:00', region: 'Australia' },
  { value: 'UTC', label: 'Coordinated Universal Time', offset: 'GMT+00:00', region: 'Global' },
];

const sessions = [
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '49.204.117.154' },
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '106.219.176.10' },
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '49.205.83.150' },
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '49.204.142.15' },
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '49.204.142.15' },
  { device: 'Windows Edge', location: 'Chennai, Tamil Nadu, IN', ip: '49.204.142.15' },
  { device: 'Windows Chrome', location: 'Chennai, Tamil Nadu, IN', ip: '127.0.0.1' },
  { device: 'Windows Chrome', location: 'Chennai, Tamil Nadu, IN', ip: '124.123.81.108' },
];

const initialTimezone = (() => {
  try {
    const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return timeZones.some((zone) => zone.value === localTimezone) ? localTimezone : 'Asia/Kolkata';
  } catch {
    return 'Asia/Kolkata';
  }
})();

export default function GeneralSettingsPage() {
  const router = useRouter();
  const navigation = useNavigation();
  const backLocked = useRef(false);
  const [activeTab, setActiveTab] = useState('notifications');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationPreferences, setNotificationPreferences] = useState(defaultNotifications);
  const [notificationFeedback, setNotificationFeedback] = useState('');
  const [timezone, setTimezone] = useState(initialTimezone);
  const [timezoneDraft, setTimezoneDraft] = useState(initialTimezone);
  const [timezoneQuery, setTimezoneQuery] = useState('');
  const [timezoneListOpen, setTimezoneListOpen] = useState(false);
  const [timezoneFeedback, setTimezoneFeedback] = useState('');
  const [passwords, setPasswords] = useState({ current: '', next: '', confirmation: '' });
  const [passwordVisibility, setPasswordVisibility] = useState({ current: false, next: false, confirmation: false });
  const [passwordFeedback, setPasswordFeedback] = useState({ type: '', message: '' });

  const selectedTimezone = timeZones.find((zone) => zone.value === timezoneDraft) || timeZones[0];
  const filteredTimezones = useMemo(() => {
    const query = timezoneQuery.trim().toLowerCase();
    if (!query) return timeZones;
    return timeZones.filter((zone) => `${zone.label} ${zone.value} ${zone.region} ${zone.offset}`.toLowerCase().includes(query));
  }, [timezoneQuery]);

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(NOTIFICATION_STORAGE_KEY),
      AsyncStorage.getItem(TIMEZONE_STORAGE_KEY),
    ]).then(([savedNotifications, savedTimezone]) => {
      if (!active) return;
      if (savedNotifications) {
        try {
          setNotificationPreferences({ ...defaultNotifications, ...JSON.parse(savedNotifications) });
        } catch {
          setNotificationPreferences(defaultNotifications);
        }
      }
      if (savedTimezone && timeZones.some((zone) => zone.value === savedTimezone)) {
        setTimezone(savedTimezone);
        setTimezoneDraft(savedTimezone);
      }
    }).catch(() => {
      if (active) setNotificationFeedback('Saved preferences could not be loaded.');
    });

    return () => {
      active = false;
    };
  }, []);

  const handleBack = useCallback(() => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    if (notificationsOpen) {
      setNotificationsOpen(false);
      return;
    }
    if (backLocked.current) return;
    const navigationCanGoBack = navigation.canGoBack();
    if (!navigationCanGoBack && !router.canGoBack()) return;

    backLocked.current = true;
    if (navigationCanGoBack) navigation.goBack();
    else router.back();
  }, [menuOpen, navigation, notificationsOpen, router]);

  useEffect(() => {
    const unsubscribeFocus = navigation.addListener('focus', () => {
      backLocked.current = false;
    });
    const unsubscribeTransition = navigation.addListener('transitionEnd', (event) => {
      if (event.data?.closing) backLocked.current = false;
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

  const signOut = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem('nexus.keepLoggedIn');
    router.replace('/');
  };

  const navigate = (destination) => {
    setMenuOpen(false);
    if (destination === 'setting') return true;
    if (destination === 'profile') router.push('/profile');
    else if (destination === 'tracker/reporting') router.push('/tracker/reporting');
    else if (destination === 'tracker/goals') router.push('/goals/my-goals');
    else if (destination === 'work/home') router.push('/dashboard');
    else return false;
    return true;
  };

  const saveNotifications = async () => {
    try {
      await AsyncStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notificationPreferences));
      setNotificationFeedback('Notification preferences saved on this device.');
    } catch {
      setNotificationFeedback('Unable to save notification preferences.');
    }
  };

  const saveTimezone = async () => {
    try {
      await AsyncStorage.setItem(TIMEZONE_STORAGE_KEY, timezoneDraft);
      setTimezone(timezoneDraft);
      setTimezoneFeedback('Timezone preference saved on this device.');
    } catch {
      setTimezoneFeedback('Unable to save the timezone preference.');
    }
  };

  const submitPassword = () => {
    if (!passwords.current || !passwords.next || !passwords.confirmation) {
      setPasswordFeedback({ type: 'error', message: 'Complete all three password fields.' });
      return;
    }
    if (passwords.next.length < 8) {
      setPasswordFeedback({ type: 'error', message: 'Use at least 8 characters for the new password.' });
      return;
    }
    if (passwords.next !== passwords.confirmation) {
      setPasswordFeedback({ type: 'error', message: 'The new passwords do not match.' });
      return;
    }
    setPasswordFeedback({ type: 'success', message: 'Password fields are valid. Connect an account password service to submit the change.' });
  };

  const togglePasswordVisibility = (field) => {
    setPasswordVisibility((current) => ({ ...current, [field]: !current[field] }));
  };

  const toggleNotification = (key, value) => {
    setNotificationPreferences((current) => ({ ...current, [key]: value }));
    setNotificationFeedback('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="Nexus home" onPress={() => router.replace('/dashboard')} style={styles.brand}>
            <NexusLogo size={46} />
            <Text style={styles.brandName}>Nexus</Text>
          </Pressable>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={searchOpen ? 'Close search' : 'Search'} onPress={() => setSearchOpen((open) => !open)} style={styles.headerIcon}>
              <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={22} tintColor="#F4F5FA" />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={notificationsOpen ? 'Close notifications' : 'Notifications'} onPress={() => setNotificationsOpen((open) => !open)} style={styles.headerIcon}>
              <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={22} tintColor="#F4F5FA" />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={menuOpen ? 'Close menu' : 'Open menu'} accessibilityState={{ expanded: menuOpen }} onPress={() => setMenuOpen((open) => !open)} style={styles.headerIcon}>
              <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={23} tintColor="#F4F5FA" />
            </Pressable>
          </View>
        </View>

        {searchOpen ? (
          <TextInput accessibilityLabel="Search settings" autoFocus value={searchQuery} onChangeText={setSearchQuery} placeholder="Search settings" placeholderTextColor="#9095A4" style={styles.searchInput} />
        ) : null}
        {notificationsOpen ? (
          <View style={styles.notificationPopover}>
            <Text style={styles.notificationPopoverTitle}>Notifications</Text>
            <Text style={styles.mutedText}>You are all caught up.</Text>
          </View>
        ) : null}

        <View style={styles.pageHeading}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={handleBack} hitSlop={10} style={styles.backButton}>
            <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={25} tintColor="#F5F6FA" />
          </Pressable>
          <Text style={styles.pageTitle}>Profile</Text>
          <Pressable accessibilityRole="button" onPress={signOut} style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}>
            <SymbolView name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} size={17} tintColor="#F17A67" />
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.accountNavigation}>
          <Text style={styles.sectionHeading}>Account Navigation</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Personal info" onPress={() => router.push('/profile')} style={styles.accountNavigationItem}>
            <SymbolView name={{ ios: 'person.crop.square', android: 'person_outline', web: 'person_outline' }} size={23} tintColor="#F7F7FA" />
            <Text style={styles.accountNavigationLabel}>Personal info</Text>
          </Pressable>
          <View accessibilityRole="tab" accessibilityState={{ selected: true }} style={[styles.accountNavigationItem, styles.accountNavigationItemSelected]}>
            <SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} size={23} tintColor="#FFFFFF" />
            <Text style={styles.accountNavigationLabel}>General settings</Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsTrack} accessibilityLabel="General settings sections">
          {tabs.map((tab) => (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab.id }}
              onPress={() => setActiveTab(tab.id)}
              style={({ pressed }) => [styles.tab, activeTab === tab.id && styles.tabSelected, pressed && styles.pressed]}
            >
              <SymbolView name={{ ios: tab.ios, android: tab.android, web: tab.android }} size={17} tintColor={activeTab === tab.id ? '#FFFFFF' : '#F3F4F8'} />
              <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelSelected]}>{tab.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {activeTab === 'password' ? (
          <View style={styles.settingsPanel}>
            <View style={styles.panelHeading}>
              <View style={styles.panelIcon}>
                <SymbolView name={{ ios: 'key', android: 'vpn_key', web: 'vpn_key' }} size={25} tintColor="#6178FF" />
              </View>
              <View style={styles.panelHeadingCopy}>
                <Text style={styles.panelTitle}>Change Password</Text>
                <Text style={styles.panelDescription}>Update your password to keep your account secure</Text>
              </View>
            </View>
            <PasswordField label="Current Password" value={passwords.current} visible={passwordVisibility.current} onChangeText={(value) => setPasswords((current) => ({ ...current, current: value }))} onToggleVisibility={() => togglePasswordVisibility('current')} />
            <PasswordField label="New Password" value={passwords.next} visible={passwordVisibility.next} onChangeText={(value) => setPasswords((current) => ({ ...current, next: value }))} onToggleVisibility={() => togglePasswordVisibility('next')} />
            <PasswordField label="Re-enter New Password" value={passwords.confirmation} visible={passwordVisibility.confirmation} onChangeText={(value) => setPasswords((current) => ({ ...current, confirmation: value }))} onToggleVisibility={() => togglePasswordVisibility('confirmation')} />
            {passwordFeedback.message ? <Text style={passwordFeedback.type === 'error' ? styles.errorMessage : styles.successMessage}>{passwordFeedback.message}</Text> : null}
            <Pressable accessibilityRole="button" onPress={submitPassword} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>Change Password</Text>
            </Pressable>
          </View>
        ) : null}

        {activeTab === 'sessions' ? (
          <View style={styles.sessionPanel}>
            <View style={styles.sessionHeadingRow}>
              <Text style={styles.panelTitle}>Session history</Text>
              <Text style={styles.sessionCount}>{sessions.length} sessions</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator accessibilityLabel="Session history table">
              <View style={styles.sessionTable}>
                <View style={[styles.sessionRow, styles.sessionTableHeader]}>
                  <Text style={[styles.sessionCell, styles.deviceColumn, styles.sessionHeaderText]}>Device</Text>
                  <Text style={[styles.sessionCell, styles.locationColumn, styles.sessionHeaderText]}>Location</Text>
                  <Text style={[styles.sessionCell, styles.ipColumn, styles.sessionHeaderText]}>IP Address</Text>
                </View>
                {sessions.map((session, index) => (
                  <View key={`${session.device}-${session.ip}-${index}`} style={styles.sessionRow}>
                    <Text style={[styles.sessionCell, styles.deviceColumn]}>{session.device}</Text>
                    <Text style={[styles.sessionCell, styles.locationColumn]}>{session.location}</Text>
                    <Text style={[styles.sessionCell, styles.ipColumn]}>{session.ip}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        ) : null}

        {activeTab === 'notifications' ? (
          <View style={styles.settingsPanel}>
            <Text style={styles.panelTitle}>Notification Settings</Text>
            <Text style={styles.panelDescription}>Choose which updates you want to receive.</Text>
            <NotificationRow label="Browser notifications" description="Allow browser alerts while Nexus is open." value={notificationPreferences.browser} onValueChange={(value) => toggleNotification('browser', value)} />
            <NotificationRow label="Mentions" description="Get notified when someone mentions you." value={notificationPreferences.mentions} onValueChange={(value) => toggleNotification('mentions', value)} />
            <NotificationRow label="Comments" description="Receive updates on comments and replies." value={notificationPreferences.comments} onValueChange={(value) => toggleNotification('comments', value)} />
            <NotificationRow label="Direct messages" description="Get notified when someone sends you a message." value={notificationPreferences.directMessages} onValueChange={(value) => toggleNotification('directMessages', value)} />
            {notificationFeedback ? <Text style={styles.successMessage}>{notificationFeedback}</Text> : null}
            <Pressable accessibilityRole="button" onPress={saveNotifications} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>Save Changes</Text>
            </Pressable>
          </View>
        ) : null}

        {activeTab === 'timezone' ? (
          <View style={styles.settingsPanel}>
            <View style={styles.panelHeading}>
              <View style={styles.panelIcon}>
                <SymbolView name={{ ios: 'globe', android: 'public', web: 'public' }} size={24} tintColor="#6178FF" />
              </View>
              <View style={styles.panelHeadingCopy}>
                <Text style={styles.panelTitle}>Time Zone</Text>
                <Text style={styles.panelDescription}>Customize your timezone and calendar formats</Text>
              </View>
            </View>
            <View style={styles.timezonePreview}>
              <Text style={styles.previewLabel}>Live locale preview</Text>
              <Text style={styles.previewValue}>{selectedTimezone.offset} {selectedTimezone.region}</Text>
              <View style={styles.previewDivider} />
              <View style={styles.previewColumns}>
                <View>
                  <Text style={styles.previewLabel}>TIME ZONE</Text>
                  <Text style={styles.previewStrong}>{selectedTimezone.value}</Text>
                </View>
                <View style={styles.previewRight}>
                  <Text style={styles.previewLabel}>LOCAL TIME</Text>
                  <Text style={styles.previewStrong}>{new Intl.DateTimeFormat('en-US', { timeZone: selectedTimezone.value, hour: 'numeric', minute: '2-digit' }).format(new Date())}</Text>
                </View>
              </View>
            </View>
            <Text style={styles.mutedText}>Current timezone: {timezone}</Text>
            <Text style={styles.fieldLabel}>Timezone</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Select timezone" accessibilityState={{ expanded: timezoneListOpen }} onPress={() => setTimezoneListOpen((open) => !open)} style={styles.timezoneSelect}>
              <Text style={styles.timezoneSelectText}>{selectedTimezone.offset} {selectedTimezone.region}</Text>
              <SymbolView name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }} size={20} tintColor="#F3F4F8" />
            </Pressable>
            {timezoneListOpen ? (
              <View style={styles.timezoneOptions}>
                <View style={styles.timezoneSearch}>
                  <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={17} tintColor="#A7ADBC" />
                  <TextInput accessibilityLabel="Search timezones" value={timezoneQuery} onChangeText={setTimezoneQuery} placeholder="Search timezones" placeholderTextColor="#8E94A2" style={styles.timezoneSearchInput} />
                </View>
                <ScrollView nestedScrollEnabled style={styles.timezoneList}>
                  {filteredTimezones.map((zone) => (
                    <Pressable key={zone.value} accessibilityRole="button" onPress={() => { setTimezoneDraft(zone.value); setTimezoneListOpen(false); setTimezoneQuery(''); setTimezoneFeedback(''); }} style={[styles.timezoneOption, timezoneDraft === zone.value && styles.timezoneOptionSelected]}>
                      <View>
                        <Text style={styles.timezoneOptionTitle}>{zone.label}</Text>
                        <Text style={styles.mutedText}>{zone.value} - {zone.offset}</Text>
                      </View>
                      {timezoneDraft === zone.value ? <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={18} tintColor="#FFFFFF" /> : null}
                    </Pressable>
                  ))}
                  {filteredTimezones.length === 0 ? <Text style={styles.emptyTimezone}>No matching timezones</Text> : null}
                </ScrollView>
              </View>
            ) : null}
            {timezoneFeedback ? <Text style={styles.successMessage}>{timezoneFeedback}</Text> : null}
            <Pressable accessibilityRole="button" onPress={saveTimezone} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>Save Changes</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
      <MenuDrawer visible={menuOpen} onClose={() => setMenuOpen(false)} onLogout={signOut} onNavigate={navigate} />
    </SafeAreaView>
  );
}

function PasswordField({ label, value, visible, onChangeText, onToggleVisibility }) {
  return (
    <View style={styles.passwordField}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.passwordInputWrap}>
        <TextInput
          accessibilityLabel={label}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={onChangeText}
          placeholder={`Enter ${label.toLowerCase()}`}
          placeholderTextColor="#A7AAB5"
          secureTextEntry={!visible}
          style={styles.passwordInput}
          value={value}
        />
        <Pressable accessibilityRole="button" accessibilityLabel={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} onPress={onToggleVisibility} style={styles.passwordVisibilityButton}>
          <SymbolView name={{ ios: visible ? 'eye.slash' : 'eye', android: visible ? 'visibility_off' : 'visibility', web: visible ? 'visibility_off' : 'visibility' }} size={21} tintColor="#D0D2DB" />
        </Pressable>
      </View>
    </View>
  );
}

function NotificationRow({ label, description, value, onValueChange }) {
  return (
    <View style={styles.notificationRow}>
      <View style={styles.notificationCopy}>
        <Text style={styles.notificationLabel}>{label}</Text>
        <Text style={styles.notificationDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        onValueChange={onValueChange}
        trackColor={{ false: '#41434E', true: '#4C68D9' }}
        thumbColor={value ? '#FFFFFF' : '#C7C9D0'}
        value={value}
      />
    </View>
  );
}
