import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NexusLogo from '@/components/nexus-logo';
import { styles } from './chat.styles';

const initialMessages = [
  {
    id: 'raja',
    name: 'Raja',
    message: 'Okay, got it!',
    time: '10:25 AM',
    thread: [
      { id: 'raja-1', text: 'Can you review the sprint update?', sender: 'me', time: '10:20 AM' },
      { id: 'raja-2', text: 'Okay, got it!', sender: 'them', time: '10:25 AM' },
    ],
  },
  {
    id: 'giri',
    name: 'Giri',
    message: 'Thank you.',
    time: '10:20 AM',
    thread: [
      { id: 'giri-1', text: 'I sent you the latest changes.', sender: 'me', time: '10:15 AM' },
      { id: 'giri-2', text: 'Thank you.', sender: 'them', time: '10:20 AM' },
    ],
  },
  { id: 'mani', name: 'Mani', message: 'Hi', time: '10:10 AM', thread: [{ id: 'mani-1', text: 'Hi', sender: 'them', time: '10:10 AM' }] },
  { id: 'sathish', name: 'Sathish', message: 'Good Morning', time: '9:10 AM', thread: [{ id: 'sathish-1', text: 'Good Morning', sender: 'them', time: '9:10 AM' }] },
  { id: 'ajay', name: 'Ajay', message: 'Welcome!', time: '9:05 AM', thread: [{ id: 'ajay-1', text: 'Welcome!', sender: 'them', time: '9:05 AM' }] },
];

const groups = [
  {
    id: 'engineering',
    name: 'Engineering Team',
    message: 'Raja: Sprint plan is ready.',
    time: '10:15 AM',
    members: 8,
    thread: [{ id: 'engineering-1', text: 'Sprint plan is ready.', sender: 'them', author: 'Raja', time: '10:15 AM' }],
  },
  {
    id: 'product',
    name: 'Product Team',
    message: 'Mani: Shared the latest update.',
    time: '9:45 AM',
    members: 6,
    thread: [{ id: 'product-1', text: 'Shared the latest update.', sender: 'them', author: 'Mani', time: '9:45 AM' }],
  },
  {
    id: 'design',
    name: 'Design Sync',
    message: 'Sathish: Thanks everyone.',
    time: 'Yesterday',
    members: 5,
    thread: [{ id: 'design-1', text: 'Thanks everyone.', sender: 'them', author: 'Sathish', time: 'Yesterday' }],
  },
];

export default function ChatScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { compose } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('Direct Messages');
  const [search, setSearch] = useState('');
  const [newChatSearch, setNewChatSearch] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedPeople, setSelectedPeople] = useState([]);
  const [chatMenuOpen, setChatMenuOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [groupMessages, setGroupMessages] = useState(groups);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [threadMessages, setThreadMessages] = useState([]);
  const [messageDraft, setMessageDraft] = useState('');
  const conversationIdSequence = useRef(0);
  const requestedCompose = Array.isArray(compose) ? compose[0] : compose;
  const newChatType = requestedCompose === 'group' ? 'group' : 'direct';
  const newChatVisible = requestedCompose === 'direct' || requestedCompose === 'group';

  const people = useMemo(() => (
    [...new Set([...initialMessages.map((item) => item.name), ...messages.map((item) => item.name)])]
      .filter((name) => name.toLowerCase().includes(newChatSearch.trim().toLowerCase()))
  ), [messages, newChatSearch]);

  const rows = activeTab === 'Direct Messages' ? messages : groupMessages;
  const visibleRows = rows.filter((item) => (
    [item.name, item.message].some((value) => value.toLowerCase().includes(search.trim().toLowerCase()))
  ));

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else router.replace('/dashboard');
  };

  const startConversation = (name) => {
    const existing = messages.find((item) => item.name === name);
    const conversation = existing || {
      id: `chat-new-${conversationIdSequence.current++}`,
      name,
      message: 'Start a conversation',
      time: 'Now',
      thread: [],
    };
    if (!existing) setMessages((current) => [conversation, ...current]);
    setActiveTab('Direct Messages');
    setSelectedConversation({ id: conversation.id, name: conversation.name, isGroup: false });
    setThreadMessages(conversation.thread);
    setMessageDraft('');
    setSearch('');
    setNewChatSearch('');
    router.setParams({ compose: undefined });
  };

  const closeNewChat = () => {
    router.setParams({ compose: undefined });
    setNewChatSearch('');
    setNewGroupName('');
    setSelectedPeople([]);
  };

  const toggleSelectedPerson = (name) => {
    setSelectedPeople((current) => (
      current.includes(name)
        ? current.filter((person) => person !== name)
        : [...current, name]
    ));
  };

  const openNewChat = (type) => {
    setChatMenuOpen(false);
    setNewChatSearch('');
    setNewGroupName('');
    setSelectedPeople([]);
    router.setParams({ compose: type });
  };

  const createGroupConversation = () => {
    const name = newGroupName.trim();
    if (!name || selectedPeople.length === 0) return;

    const group = {
      id: `group-new-${conversationIdSequence.current++}`,
      name,
      message: `You created ${name}`,
      time: 'Now',
      members: selectedPeople.length + 1,
      thread: [],
    };
    setGroupMessages((current) => [group, ...current]);
    setActiveTab('Groups');
    setSelectedConversation({ id: group.id, name: group.name, isGroup: true });
    setThreadMessages([]);
    setMessageDraft('');
    router.setParams({ compose: undefined });
    setNewGroupName('');
    setSelectedPeople([]);
  };

  const openConversation = (item, isGroup) => {
    setSelectedConversation({ id: item.id, name: item.name, isGroup });
    setThreadMessages(item.thread || []);
    setMessageDraft('');
  };

  const sendMessage = () => {
    const text = messageDraft.trim();
    if (!text || !selectedConversation) return;

    const newMessage = {
      id: `message-${conversationIdSequence.current++}`,
      text,
      sender: 'me',
      time: 'Now',
    };
    setThreadMessages((current) => [...current, newMessage]);
    if (selectedConversation.isGroup) {
      setGroupMessages((current) => current.map((item) => (
        item.id === selectedConversation.id
          ? {
            ...item,
            message: `You: ${text}`,
            time: 'Now',
            thread: [...(item.thread || []), newMessage],
          }
          : item
      )));
    } else {
      setMessages((current) => current.map((item) => (
        item.id === selectedConversation.id
          ? { ...item, message: text, time: 'Now', thread: [...(item.thread || []), newMessage] }
          : item
      )));
    }
    setMessageDraft('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.appHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nexus home"
          onPress={() => router.replace('/dashboard')}
          style={styles.brand}
        >
          <NexusLogo size={34} />
          <Text style={styles.brandName}>Nexus</Text>
        </Pressable>
        <View style={styles.headerActions}>
          <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={20} tintColor="#F4F5FA" />
          <SymbolView name={{ ios: 'bell', android: 'notifications', web: 'notifications' }} size={20} tintColor="#F4F5FA" />
          <SymbolView name={{ ios: 'line.3.horizontal', android: 'menu', web: 'menu' }} size={22} tintColor="#F4F5FA" />
        </View>
      </View>

      <View style={styles.chatPanel}>
        {selectedConversation ? (
          <ConversationView
            conversation={selectedConversation}
            messages={threadMessages}
            draft={messageDraft}
            onBack={() => setSelectedConversation(null)}
            onDraftChange={setMessageDraft}
            onSend={sendMessage}
          />
        ) : (
          <>
            <View style={styles.panelHeading}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={goBack}
                style={styles.backButton}
              >
                <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={21} tintColor="#F4F5FA" />
              </Pressable>
              <Text style={styles.panelTitle}>Chat</Text>
            </View>

            <View style={styles.searchBox}>
              <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={19} tintColor="#D0D2D8" />
              <TextInput
                accessibilityLabel="Search your colleagues"
                value={search}
                onChangeText={setSearch}
                placeholder="Search your colleagues..."
                placeholderTextColor="#A1A2AA"
                style={styles.searchInput}
              />
            </View>

            <View style={styles.tabs}>
              {['Direct Messages', 'Groups'].map((tab) => {
                const selected = activeTab === tab;
                return (
                  <Pressable
                    key={tab}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    onPress={() => setActiveTab(tab)}
                    style={[styles.tab, selected && styles.selectedTab]}
                  >
                    <SymbolView
                      name={tab === 'Groups'
                        ? { ios: 'person.2', android: 'group', web: 'group' }
                        : { ios: 'person.2.fill', android: 'people', web: 'people' }}
                      size={14}
                      tintColor={selected ? '#FFFFFF' : '#D8D9DE'}
                    />
                    <Text style={[styles.tabText, selected && styles.selectedTabText]}>{tab}</Text>
                  </Pressable>
                );
              })}
            </View>

            <ScrollView
              style={styles.messageList}
              contentContainerStyle={styles.messageListContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {visibleRows.map((item) => (
                <ConversationRow
                  key={item.id}
                  item={item}
                  isGroup={activeTab === 'Groups'}
                  onPress={() => openConversation(item, activeTab === 'Groups')}
                />
              ))}
              {visibleRows.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>No conversations found.</Text>
                </View>
              ) : null}
            </ScrollView>
          </>
        )}
      </View>

      {chatMenuOpen && !selectedConversation ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close chat options"
          onPress={() => setChatMenuOpen(false)}
          style={styles.newChatDismissLayer}
        />
      ) : null}

      {chatMenuOpen && !selectedConversation ? (
        <View style={styles.newChatMenu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New Group chat"
            onPress={() => openNewChat('group')}
            style={styles.newChatMenuItem}
          >
            <SymbolView name={{ ios: 'person.2.fill', android: 'group', web: 'group' }} size={20} tintColor="#FFFFFF" />
            <Text style={styles.newChatMenuText}>New Group chat</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="New Direct chat"
            onPress={() => openNewChat('direct')}
            style={styles.newChatMenuItem}
          >
            <SymbolView name={{ ios: 'person.2.fill', android: 'people', web: 'people' }} size={20} tintColor="#FFFFFF" />
            <Text style={styles.newChatMenuText}>New Direct chat</Text>
          </Pressable>
        </View>
      ) : null}

      {!selectedConversation ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={chatMenuOpen ? 'Close chat options' : 'Open chat options'}
          accessibilityState={{ expanded: chatMenuOpen }}
          onPress={() => setChatMenuOpen((current) => !current)}
          style={[styles.newChatButton, chatMenuOpen && styles.newChatButtonOpen]}
        >
          <SymbolView
            name={chatMenuOpen
              ? { ios: 'bubble.left', android: 'chat_bubble_outline', web: 'chat_bubble_outline' }
              : { ios: 'plus.bubble', android: 'add_comment', web: 'add_comment' }}
            size={36}
            tintColor="#FFFFFF"
          />
          {chatMenuOpen ? <Text style={styles.newChatCloseMark}>×</Text> : null}
        </Pressable>
      ) : null}

      <Modal
        visible={newChatVisible}
        transparent
        animationType="fade"
        onRequestClose={closeNewChat}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close new chat"
            onPress={closeNewChat}
            style={styles.modalBackdrop}
          />
          <View style={styles.newChatDialog}>
            <View style={styles.dialogHeading}>
              <Text style={styles.dialogTitle}>
                {newChatType === 'group' ? 'New Group chat' : 'New Direct chat'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close new chat"
                onPress={closeNewChat}
                style={styles.closeButton}
              >
                <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={19} tintColor="#F4F5FA" />
              </Pressable>
            </View>
            {newChatType === 'group' ? (
              <TextInput
                accessibilityLabel="Group name"
                value={newGroupName}
                onChangeText={setNewGroupName}
                placeholder="Group name"
                placeholderTextColor="#A1A2AA"
                style={styles.dialogSearch}
              />
            ) : null}
            <TextInput
              accessibilityLabel="Search contacts"
              value={newChatSearch}
              onChangeText={setNewChatSearch}
              placeholder="Search colleagues..."
              placeholderTextColor="#A1A2AA"
              style={styles.dialogSearch}
            />
            <ScrollView style={styles.contactList} keyboardShouldPersistTaps="handled">
              {people.map((person) => (
                <Pressable
                  key={person}
                  accessibilityRole="button"
                  accessibilityLabel={newChatType === 'group' ? `Select ${person}` : `Start chat with ${person}`}
                  accessibilityState={newChatType === 'group' ? { selected: selectedPeople.includes(person) } : undefined}
                  onPress={() => (
                    newChatType === 'group' ? toggleSelectedPerson(person) : startConversation(person)
                  )}
                  style={[
                    styles.contactRow,
                    newChatType === 'group' && selectedPeople.includes(person) && styles.selectedContactRow,
                  ]}
                >
                  <View style={styles.avatar}>
                    <Text style={styles.avatarInitial}>{person.slice(0, 1).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.contactOptionName}>{person}</Text>
                  {newChatType === 'group' ? (
                    <SymbolView
                      name={selectedPeople.includes(person)
                        ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
                        : { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' }}
                      size={19}
                      tintColor={selectedPeople.includes(person) ? '#91A8FF' : '#D8D9DE'}
                    />
                  ) : (
                    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={17} tintColor="#D8D9DE" />
                  )}
                </Pressable>
              ))}
            </ScrollView>
            {newChatType === 'group' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create group chat"
                onPress={createGroupConversation}
                disabled={!newGroupName.trim() || selectedPeople.length === 0}
                style={[
                  styles.createGroupButton,
                  (!newGroupName.trim() || selectedPeople.length === 0) && styles.createGroupButtonDisabled,
                ]}
              >
                <Text style={styles.createGroupButtonText}>Create Group</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ConversationRow({ item, isGroup, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open conversation with ${item.name}`}
      onPress={onPress}
      style={styles.conversationRow}
    >
      <View style={styles.avatar}>
        {isGroup ? (
          <SymbolView name={{ ios: 'person.3.fill', android: 'groups', web: 'groups' }} size={20} tintColor="#FFFFFF" />
        ) : (
          <Text style={styles.avatarInitial}>{item.name.slice(0, 1).toUpperCase()}</Text>
        )}
      </View>
      <View style={styles.conversationCopy}>
        <View style={styles.conversationHeading}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.messageTime}>{item.time}</Text>
        </View>
        <View style={styles.messagePreviewRow}>
          <Text numberOfLines={1} style={styles.messagePreview}>{item.message}</Text>
          {isGroup ? <Text style={styles.groupMembers}>{item.members} members</Text> : null}
        </View>
      </View>
      <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={18} tintColor="#F4F5FA" />
    </Pressable>
  );
}

function ConversationView({ conversation, messages, draft, onBack, onDraftChange, onSend }) {
  return (
    <>
      <View style={styles.threadHeading}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back to conversations" onPress={onBack} style={styles.backButton}>
          <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={21} tintColor="#F4F5FA" />
        </Pressable>
        <View style={styles.threadAvatar}>
          {conversation.isGroup ? (
            <SymbolView name={{ ios: 'person.3.fill', android: 'groups', web: 'groups' }} size={19} tintColor="#FFFFFF" />
          ) : (
            <Text style={styles.avatarInitial}>{conversation.name.slice(0, 1).toUpperCase()}</Text>
          )}
        </View>
        <View style={styles.threadHeadingCopy}>
          <Text style={styles.threadName}>{conversation.name}</Text>
          <Text style={styles.threadStatus}>{conversation.isGroup ? 'Group conversation' : 'Direct message'}</Text>
        </View>
      </View>
      <ScrollView
        style={styles.threadList}
        contentContainerStyle={styles.threadListContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          <View style={styles.threadEmptyState}>
            <Text style={styles.threadEmptyText}>Start a conversation with {conversation.name}.</Text>
          </View>
        ) : messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.sender === 'me' ? styles.sentMessageBubble : styles.receivedMessageBubble,
            ]}
          >
            {message.author ? <Text style={styles.messageAuthor}>{message.author}</Text> : null}
            <Text style={styles.threadMessageText}>{message.text}</Text>
            <Text style={styles.threadMessageTime}>{message.time}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Write a message"
          value={draft}
          onChangeText={onDraftChange}
          onSubmitEditing={onSend}
          placeholder="Write a message..."
          placeholderTextColor="#A1A2AA"
          style={styles.composerInput}
          returnKeyType="send"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          onPress={onSend}
          disabled={!draft.trim()}
          style={[styles.sendButton, !draft.trim() && styles.sendButtonDisabled]}
        >
          <SymbolView name={{ ios: 'arrow.up', android: 'send', web: 'send' }} size={18} tintColor="#FFFFFF" />
        </Pressable>
      </View>
    </>
  );
}
