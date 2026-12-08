import { useNavigation, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './strategy-map.styles';

const tabs = [
  { id: 'strategy-map', label: 'Strategy map' },
  { id: 'team-goals', label: 'Team goals' },
  { id: 'my-goals', label: 'My goals' },
];

const initialObjectives = [
  {
    id: 'product-adoption',
    category: 'Product Excellence',
    period: 'Q1 - Q2 FY26',
    title: 'Product Experience & User Adoption',
    description: 'Drive daily active engagement through friction free workflows, refined, and instant collaboration.',
    progress: 80,
  },
  {
    id: 'platform-quality',
    title: 'Enhance Product Quality & Platform Reliability',
    progress: 75,
    status: 'On track',
    owner: 'Sathish',
    date: 'Mar 31, 2026',
  },
  {
    id: 'onboarding',
    title: 'Redesign User Onboarding & First-Run Experience',
    progress: 95,
    status: 'On track',
    owner: 'Ajay',
    date: 'Mar 31, 2026',
  },
];

const strategicPillars = [
  {
    label: 'Product Experience & User Adoption (Product Excellence)',
    category: 'Product Excellence',
  },
];

const initialObjectiveForm = {
  name: '',
  pillar: strategicPillars[0].label,
  timeframe: 'Q2 FY26',
  lead: 'Engineering Lead',
  dueDate: '25-11-2026',
};

const statusLegend = [
  { label: 'On Track', color: '#67D27B' },
  { label: 'At Risk', color: '#FF7777' },
  { label: 'Off Track', color: '#E8DC61' },
  { label: 'Achieved', color: '#D5A2FF' },
];

export default function StrategyMapScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [objectives, setObjectives] = useState(initialObjectives);
  const [search, setSearch] = useState('');
  const [modalMode, setModalMode] = useState(null);
  const [objectiveName, setObjectiveName] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [objectiveForm, setObjectiveForm] = useState(initialObjectiveForm);
  const [pillarOptionsVisible, setPillarOptionsVisible] = useState(false);
  const [objectiveFormError, setObjectiveFormError] = useState('');

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else router.replace('/dashboard');
  };

  const openObjectiveForm = (mode) => {
    setModalMode(mode);
    setObjectiveName('');
    setValidationMessage('');
    setObjectiveForm(initialObjectiveForm);
    setPillarOptionsVisible(false);
    setObjectiveFormError('');
  };

  const addObjective = () => {
    const title = objectiveName.trim();
    if (!title) {
      setValidationMessage('Enter an objective name.');
      return;
    }

    setObjectives((current) => [{
      id: `objective-${Date.now()}`,
      title,
      progress: 0,
      status: 'On track',
      owner: 'Jagadeep',
      date: 'Mar 31, 2026',
    }, ...current]);
    setModalMode(null);
    setObjectiveName('');
  };

  const createStrategicObjective = () => {
    const title = objectiveForm.name.trim();
    if (!title) {
      setObjectiveFormError('Objective name is required.');
      return;
    }

    const pillar = strategicPillars.find((item) => item.label === objectiveForm.pillar);
    if (!pillar) {
      setObjectiveFormError('Choose a strategic pillar.');
      return;
    }

    setObjectives((current) => [{
      id: `objective-${Date.now()}`,
      category: pillar.category,
      period: objectiveForm.timeframe.trim(),
      title,
      progress: 0,
      status: 'On track',
      owner: objectiveForm.lead.trim(),
      date: objectiveForm.dueDate.trim(),
    }, ...current]);
    setModalMode(null);
    setObjectiveForm(initialObjectiveForm);
    setObjectiveFormError('');
  };

  const normalizedSearch = search.trim().toLowerCase();
  const visibleObjectives = objectives.filter((objective) => (
    [objective.title, objective.category, objective.owner]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedSearch))
  ));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.panel}>
        <View style={styles.heading}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={goBack}
            style={styles.backButton}
          >
            <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={20} tintColor="#F4F5FA" />
          </Pressable>
          <Text style={styles.title}>Strategy Map</Text>
          <View style={styles.headingSpacer} />
          <View style={styles.assistanceButton}>
            <Text style={styles.assistanceText}>Need Assistance</Text>
          </View>
        </View>

        <View style={styles.tabs}>
          {tabs.map((tab) => {
            const selected = tab.id === 'strategy-map';
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="button"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => router.push(`/goals/${tab.id}`)}
                style={[styles.tab, selected && styles.selectedTab]}
              >
                <Text style={[styles.tabText, selected && styles.selectedTabText]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.alignmentCard}>
            <View style={styles.alignmentIcon}>
              <SymbolView name={{ ios: 'sparkles', android: 'stars', web: 'stars' }} size={18} tintColor="#9EAFFF" />
            </View>
            <View style={styles.alignmentCopy}>
              <Text style={styles.alignmentTitle}>STRATEGIC ALIGNMENT</Text>
              <View style={styles.alignmentProgress}>
                <View style={styles.alignmentProgressFill} />
              </View>
            </View>
            <View style={styles.alignmentScore}>
              <View style={styles.highBadge}>
                <SymbolView name={{ ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' }} size={13} tintColor="#6DE08B" />
                <Text style={styles.highText}>High</Text>
              </View>
              <Text style={styles.scoreText}>66%</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => openObjectiveForm('alignment')}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>Add</Text>
              <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.summaryRow}>
            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, styles.pillarIcon]}>
                <SymbolView name={{ ios: 'square.stack.3d.up', android: 'layers', web: 'layers' }} size={17} tintColor="#F6AA38" />
              </View>
              <Text style={styles.summaryText}>
                <Text style={styles.summaryNumber}>4 Strategic Pillars</Text>
                {'\n'}Active corporate themes
              </Text>
            </View>
            <View style={styles.summaryCard}>
              <View style={[styles.summaryIcon, styles.goalIcon]}>
                <SymbolView name={{ ios: 'scope', android: 'track_changes', web: 'track_changes' }} size={17} tintColor="#75D489" />
              </View>
              <Text style={styles.summaryText}>
                <Text style={styles.summaryNumber}>4 Mapped Goals</Text>
                {'\n'}6 on track | 1 at risk
              </Text>
            </View>
          </View>

          <TextInput
            accessibilityLabel="Search objectives, teams, owners"
            value={search}
            onChangeText={setSearch}
            placeholder="Search objectives, teams, owners..."
            placeholderTextColor="#A1A2AA"
            style={styles.searchInput}
          />

          <View style={styles.legend}>
            {statusLegend.map((item) => (
              <View key={item.label} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                <Text style={styles.legendText}>{item.label}</Text>
              </View>
            ))}
          </View>

          {visibleObjectives.map((objective, index) => (
            <ObjectiveCard
              key={objective.id}
              objective={objective}
              featured={index === 0 && Boolean(objective.category)}
            />
          ))}
          {visibleObjectives.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No objectives match your search.</Text>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => openObjectiveForm('link')}
            style={styles.linkObjectiveButton}
          >
            <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={18} tintColor="#F4F5FA" />
            <Text style={styles.linkObjectiveText}>Link Objective</Text>
          </Pressable>
        </ScrollView>

      </View>

      <Modal
        visible={modalMode !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setModalMode(null);
          setPillarOptionsVisible(false);
        }}
      >
        <View style={styles.modalRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close objective form"
            onPress={() => {
              setModalMode(null);
              setPillarOptionsVisible(false);
            }}
            style={styles.modalBackdrop}
          />
          {modalMode === 'alignment' ? (
            <View style={styles.createObjectiveDialog}>
              <View style={styles.createObjectiveHeader}>
                <Text style={styles.createObjectiveTitle}>Create Strategic Objective</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close objective form"
                  onPress={() => setModalMode(null)}
                  style={styles.closeObjectiveButton}
                >
                  <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={19} tintColor="#F4F5FA" />
                </Pressable>
              </View>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.createObjectiveContent}
              >
                <View style={styles.objectiveFormField}>
                  <Text style={styles.objectiveFormLabel}>Objective Name*</Text>
                  <TextInput
                    accessibilityLabel="Objective Name"
                    value={objectiveForm.name}
                    onChangeText={(value) => {
                      setObjectiveForm((current) => ({ ...current, name: value }));
                      setObjectiveFormError('');
                    }}
                    placeholder="e.g. Expand Enterprise Multi-Region Scalability"
                    placeholderTextColor="#A6A6AA"
                    style={styles.objectiveFormInput}
                  />
                </View>
                <View style={styles.objectiveFormField}>
                  <Text style={styles.objectiveFormLabel}>Align with Strategic Pillar*</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Select strategic pillar"
                    accessibilityState={{ expanded: pillarOptionsVisible }}
                    onPress={() => setPillarOptionsVisible((visible) => !visible)}
                    style={styles.pillarSelect}
                  >
                    <Text numberOfLines={1} style={styles.pillarSelectText}>{objectiveForm.pillar}</Text>
                    <SymbolView name={{ ios: 'chevron.down', android: 'arrow_drop_down', web: 'arrow_drop_down' }} size={17} tintColor="#F4F5FA" />
                  </Pressable>
                  {pillarOptionsVisible ? (
                    <View style={styles.pillarOptions}>
                      {strategicPillars.map((pillar) => (
                        <Pressable
                          key={pillar.label}
                          accessibilityRole="button"
                          onPress={() => {
                            setObjectiveForm((current) => ({ ...current, pillar: pillar.label }));
                            setPillarOptionsVisible(false);
                            setObjectiveFormError('');
                          }}
                          style={styles.pillarOption}
                        >
                          <Text style={styles.pillarOptionText}>{pillar.label}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
                <View style={styles.objectiveFormRow}>
                  <View style={[styles.objectiveFormField, styles.objectiveFormColumn]}>
                    <Text style={styles.objectiveFormLabel}>Target Timeframe</Text>
                    <TextInput
                      accessibilityLabel="Target Timeframe"
                      value={objectiveForm.timeframe}
                      onChangeText={(value) => setObjectiveForm((current) => ({ ...current, timeframe: value }))}
                      placeholder="Q2 FY26"
                      placeholderTextColor="#A6A6AA"
                      style={styles.objectiveFormInput}
                    />
                  </View>
                  <View style={[styles.objectiveFormField, styles.objectiveFormColumn]}>
                    <Text style={styles.objectiveFormLabel}>Accountable Lead</Text>
                    <TextInput
                      accessibilityLabel="Accountable Lead"
                      value={objectiveForm.lead}
                      onChangeText={(value) => setObjectiveForm((current) => ({ ...current, lead: value }))}
                      placeholder="Engineering Lead"
                      placeholderTextColor="#A6A6AA"
                      style={styles.objectiveFormInput}
                    />
                  </View>
                </View>
                <View style={styles.objectiveFormField}>
                  <Text style={styles.objectiveFormLabel}>Due Date</Text>
                  <View style={styles.dueDateField}>
                    <TextInput
                      accessibilityLabel="Due Date"
                      value={objectiveForm.dueDate}
                      onChangeText={(value) => setObjectiveForm((current) => ({ ...current, dueDate: value }))}
                      placeholder="DD-MM-YYYY"
                      placeholderTextColor="#A6A6AA"
                      style={styles.dueDateInput}
                    />
                    <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={18} tintColor="#F4F5FA" />
                  </View>
                </View>
                {objectiveFormError ? <Text style={styles.validationMessage}>{objectiveFormError}</Text> : null}
              </ScrollView>
              <View style={styles.createObjectiveActions}>
                <Pressable onPress={() => setModalMode(null)} style={styles.createObjectiveCancel}>
                  <Text style={styles.dialogCancelText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={createStrategicObjective} style={styles.createObjectiveConfirm}>
                  <Text style={styles.dialogConfirmText}>Add to Strategy Map</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.objectiveDialog}>
              <Text style={styles.dialogTitle}>Link Objective</Text>
              <TextInput
                accessibilityLabel="Objective name"
                value={objectiveName}
                onChangeText={(value) => {
                  setObjectiveName(value);
                  setValidationMessage('');
                }}
                placeholder="Enter objective name"
                placeholderTextColor="#85858C"
                style={styles.dialogInput}
              />
              {validationMessage ? <Text style={styles.validationMessage}>{validationMessage}</Text> : null}
              <View style={styles.dialogActions}>
                <Pressable onPress={() => setModalMode(null)} style={styles.dialogCancel}>
                  <Text style={styles.dialogCancelText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={addObjective} style={styles.dialogConfirm}>
                  <Text style={styles.dialogConfirmText}>Add</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ObjectiveCard({ objective, featured }) {
  return (
    <View style={[styles.objectiveCard, featured && styles.featuredCard]}>
      {featured ? <View style={styles.featuredStripe} /> : null}
      <View style={styles.objectiveTopLine}>
        {objective.category ? (
          <Text style={styles.categoryBadge}>{objective.category}</Text>
        ) : (
          <Text style={[styles.statusBadge, objective.status === 'On track' && styles.onTrackBadge]}>
            {objective.status}
          </Text>
        )}
        {objective.period ? <Text style={styles.periodText}>{objective.period}</Text> : null}
      </View>
      <Text style={styles.objectiveTitle}>{objective.title}</Text>
      {objective.description ? <Text style={styles.objectiveDescription}>{objective.description}</Text> : null}
      <View style={styles.objectiveProgressRow}>
        <View style={styles.objectiveProgressTrack}>
          <View style={[styles.objectiveProgressFill, { width: `${objective.progress}%` }]} />
        </View>
        <Text style={styles.objectiveProgressText}>{objective.progress}%</Text>
      </View>
      {objective.owner ? (
        <View style={styles.objectiveMeta}>
          <View style={styles.metaItem}>
            <SymbolView name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }} size={13} tintColor="#A99BFF" />
            <Text style={styles.metaText}>{objective.owner}</Text>
          </View>
          <View style={styles.metaItem}>
            <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={13} tintColor="#F4F5FA" />
            <Text style={styles.metaText}>{objective.date}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
