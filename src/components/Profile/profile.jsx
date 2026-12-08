import MenuDrawer from '@/components/menu/menu';
import NexusLogo from '@/components/nexus-logo';
import { clearAuthToken } from '@/services/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Image, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { styles } from './profile.styles';

const profileSections = [
  { label: 'Personal info', icon: 'person.crop.square', androidIcon: 'person_outline' },
  { label: 'General settings', icon: 'gearshape', androidIcon: 'settings' },
];

const contactDetails = [
  { label: 'Email', value: 'jagadeep27@gmail.com', icon: 'envelope', androidIcon: 'mail_outline' },
  { label: 'Phone', value: 'Add a phone number', icon: 'phone', androidIcon: 'call' },
  { label: 'Location', value: 'Add a location', icon: 'mappin.and.ellipse', androidIcon: 'location_on' },
];

export default function ProfilePage() {
  const router = useRouter();
  const navigation = useNavigation();
  const backActionLocked = useRef(false);
  const [activeSection, setActiveSection] = useState('Personal info');
  const [menuVisible, setMenuVisible] = useState(false);
  const [name, setName] = useState('Jagadeep K');
  const [jobTitle, setJobTitle] = useState('');
  const [editingTitle, setEditingTitle] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [email, setEmail] = useState('jagadeep27@gmail.com');
  const [phone, setPhone] = useState('');
  const [editingContact, setEditingContact] = useState(null);

  const pickProfilePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUrl(result.assets[0].uri);
    }
  };

  const signOut = async () => {
    await clearAuthToken();
    await AsyncStorage.removeItem('nexus.keepLoggedIn');
    router.replace('/');
  };

  const goBack = useCallback(() => {
    if (backActionLocked.current || !navigation.canGoBack()) return;
    backActionLocked.current = true;
    navigation.goBack();
  }, [navigation]);

  const navigate = (destination) => {
    setMenuVisible(false);
    if (destination === 'profile') return true;
    if (destination === 'tracker/reporting') router.push('/tracker/reporting');
    else if (destination === 'tracker/goals') router.push('/goals/my-goals');
    else if (destination === 'setting') router.push('/general-settings');
    else if (destination === 'work/home') router.push('/dashboard');
    else return false;
    return true;
  };

  useEffect(() => {
    const unsubscribeFocus = navigation.addListener('focus', () => {
      backActionLocked.current = false;
    });
    const unsubscribeTransition = navigation.addListener('transitionEnd', (event) => {
      if (event.data?.closing) backActionLocked.current = false;
    });
    const hardwareBackSubscription = Platform.OS === 'web'
      ? null
      : BackHandler.addEventListener('hardwareBackPress', () => {
        goBack();
        return true;
      });

    return () => {
      unsubscribeFocus();
      unsubscribeTransition();
      hardwareBackSubscription?.remove();
    };
  }, [goBack, navigation]);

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
            <HeaderIcon label="Search" ios="magnifyingglass" android="search" />
            <HeaderIcon label="Notifications" ios="bell" android="notifications_none" />
            <Pressable accessibilityRole="button" accessibilityLabel={menuVisible ? 'Close menu' : 'Open menu'} accessibilityState={{ expanded: menuVisible }} onPress={() => setMenuVisible((visible) => !visible)} style={styles.headerIcon}>
              <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={23} tintColor="#F4F5FA" />
            </Pressable>
          </View>
        </View>

        <View style={styles.pageHeading}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back to dashboard" onPress={goBack} hitSlop={10} style={styles.backButton}>
            <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={25} tintColor="#F5F6FA" />
          </Pressable>
          <Text style={styles.pageTitle}>Profile</Text>
          <Pressable accessibilityRole="button" onPress={signOut} style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}>
            <SymbolView name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} size={17} tintColor="#F17A67" />
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>

        <View style={styles.navigationSection}>
          <Text style={styles.sectionHeading}>Account Navigation</Text>
          {profileSections.map((section) => {
            const selected = activeSection === section.label;
            return (
              <Pressable
                key={section.label}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => {
                  if (section.label === 'General settings') {
                    router.push('/general-settings');
                    return;
                  }
                  setActiveSection(section.label);
                }}
                style={({ pressed }) => [styles.navigationItem, selected && styles.navigationItemSelected, pressed && styles.pressed]}
              >
                <SymbolView name={{ ios: section.icon, android: section.androidIcon, web: section.androidIcon }} size={25} tintColor="#F7F7FA" />
                <Text style={styles.navigationLabel}>{section.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.onlineRow}>
            <View style={styles.onlineIndicator}><View style={styles.onlineDot} /></View>
            <Text style={styles.onlineText}>Online &amp; Active</Text>
          </View>
          <View style={styles.strengthCard}>
            <SymbolView name={{ ios: 'sparkle', android: 'auto_awesome', web: 'auto_awesome' }} size={22} tintColor="#F2F1F8" />
            <View style={styles.strengthCopy}>
              <Text style={styles.strengthLabel}>Profile Strength</Text>
              <Text style={styles.strengthValue}>29%</Text>
            </View>
            <View style={styles.progressTrack}>
              <Svg width="34%" height="100%" viewBox="0 0 100 8" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="profile-strength-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor="#815BFF" />
                    <Stop offset="55%" stopColor="#C47AFF" />
                    <Stop offset="100%" stopColor="#39C7F4" />
                  </LinearGradient>
                </Defs>
                <Rect width="100" height="8" rx="4" fill="url(#profile-strength-gradient)" />
              </Svg>
            </View>
          </View>
          <View style={styles.summaryFooter}>
            <View>
              <Text style={styles.summaryValue}>User</Text>
              <Text style={styles.summaryLabel}>Role</Text>
            </View>
            <View style={styles.workspaceInfo}>
              <Text style={styles.summaryValue}>LUX</Text>
              <Text style={styles.summaryLabel}>Workspace</Text>
            </View>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            {photoUrl.trim() ? (
              <Image source={{ uri: photoUrl.trim() }} style={styles.avatarImage} accessibilityLabel="Profile photo" />
            ) : (
              <Text style={styles.avatarInitial}>{name.trim().charAt(0).toUpperCase() || 'J'}</Text>
            )}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={photoUrl ? 'Change profile photo' : 'Upload profile photo from device'} onPress={pickProfilePhoto} style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
            <SymbolView name={{ ios: 'camera', android: 'photo_camera', web: 'photo_camera' }} size={20} tintColor="#FFFFFF" />
            <Text style={styles.photoButtonText}>{photoUrl ? 'Change image' : 'Upload from device'}</Text>
          </Pressable>
          <View style={styles.nameRow}>
            <TextInput accessibilityLabel="Profile name" value={name} onChangeText={setName} style={styles.nameInput} />
          </View>
          <View style={styles.jobTitleRow}>
            {editingTitle ? (
              <TextInput
                accessibilityLabel="Job title"
                autoFocus
                value={jobTitle}
                onChangeText={setJobTitle}
                placeholder="Add a job title"
                placeholderTextColor="#F4F4F6"
                style={styles.jobTitleInput}
                onSubmitEditing={() => setEditingTitle(false)}
                returnKeyType="done"
              />
            ) : (
              <Text style={styles.jobTitle}>{jobTitle || 'Add a job title'}</Text>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel={editingTitle ? 'Save job title' : 'Edit job title'} onPress={() => setEditingTitle((editing) => !editing)} hitSlop={8}>
              <SymbolView name={{ ios: editingTitle ? 'checkmark.square' : 'square.and.pencil', android: editingTitle ? 'check_box' : 'edit_square', web: editingTitle ? 'check_box' : 'edit' }} size={22} tintColor="#FFFFFF" />
            </Pressable>
          </View>
          <View style={styles.roleBadge}><Text style={styles.roleBadgeText}>USER</Text></View>

          <View style={styles.contactList}>
            {contactDetails.map((detail) => {
              const editable = detail.label === 'Email' || detail.label === 'Phone';
              const editing = editingContact === detail.label;
              const value = detail.label === 'Email' ? email : detail.label === 'Phone' ? phone : detail.value;

              return (
                <View key={detail.label} style={styles.contactRow}>
                  <View style={styles.contactIcon}>
                    <SymbolView name={{ ios: detail.icon, android: detail.androidIcon, web: detail.androidIcon }} size={23} tintColor="#F5F6FA" />
                  </View>
                  <View style={styles.contactCopy}>
                    <Text style={styles.contactLabel}>{detail.label}</Text>
                    {editing ? (
                      <TextInput
                        accessibilityLabel={`Edit ${detail.label.toLowerCase()}`}
                        autoCapitalize="none"
                        autoFocus
                        keyboardType={detail.label === 'Email' ? 'email-address' : 'phone-pad'}
                        onChangeText={detail.label === 'Email' ? setEmail : setPhone}
                        onSubmitEditing={() => setEditingContact(null)}
                        placeholder={detail.label === 'Phone' ? 'Add a phone number' : undefined}
                        placeholderTextColor="#A0A0AA"
                        returnKeyType="done"
                        style={styles.contactInput}
                        value={value}
                      />
                    ) : (
                      <Text style={styles.contactValue}>{value || (detail.label === 'Phone' ? 'Add a phone number' : '')}</Text>
                    )}
                  </View>
                  {editable ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${editing ? 'Save' : 'Edit'} ${detail.label.toLowerCase()}`}
                      onPress={() => setEditingContact(editing ? null : detail.label)}
                      style={({ pressed }) => [styles.contactEditButton, pressed && styles.pressed]}
                    >
                      <SymbolView
                        name={{ ios: editing ? 'checkmark' : 'square.and.pencil', android: editing ? 'check' : 'edit', web: editing ? 'check' : 'edit' }}
                        size={21}
                        tintColor="#FFFFFF"
                      />
                    </Pressable>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <MenuDrawer visible={menuVisible} onClose={() => setMenuVisible(false)} onLogout={signOut} onNavigate={navigate} />
    </SafeAreaView>
  );
}

function HeaderIcon({ label, ios, android }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} style={styles.headerIcon}>
      <SymbolView name={{ ios, android, web: android }} size={23} tintColor="#F4F5FA" />
    </Pressable>
  );
}
