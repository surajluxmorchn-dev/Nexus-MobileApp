import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  employees as initialEmployees,
  invitations as initialInvitations,
  teams,
} from "./people.js";

import { styles } from "./people.styles.js";

export default function PeoplePage({ initialTab = "Directory" }) {
  const [employees] = useState(initialEmployees);
  const [inviteList, setInviteList] = useState(initialInvitations);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [viewType, setViewType] = useState("Grid");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All Departments");
  const [showDepartments, setShowDepartments] = useState(false);
  const [showInvite, setShowInvite] = useState(false);

  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const departments = [
    "All Departments",
    ...new Set(employees.map((person) => person.department)),
  ];

  const activeEmployees = employees.filter(
    (person) => person.status === "Active",
  );

  const filteredEmployees = useMemo(() => {
    return employees.filter((person) => {
      const matchesSearch =
        person.name.toLowerCase().includes(search.toLowerCase()) ||
        person.email.toLowerCase().includes(search.toLowerCase()) ||
        person.role.toLowerCase().includes(search.toLowerCase());

      const matchesDepartment =
        department === "All Departments" || person.department === department;

      return matchesSearch && matchesDepartment;
    });
  }, [employees, search, department]);

  const teamEmployees = filteredEmployees.filter((person) =>
    teams.some(
      (team) => Array.isArray(team.members) && team.members.includes(person.id),
    ),
  );

  const filteredInvitations = inviteList.filter(
    (person) =>
      person.name.toLowerCase().includes(search.toLowerCase()) ||
      person.email.toLowerCase().includes(search.toLowerCase()),
  );

  const handleInvite = () => {
    if (!inviteName.trim() || !inviteEmail.trim() || !inviteRole.trim()) {
      Alert.alert("Missing Details", "Please enter all invitation details.");
      return;
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!validEmail.test(inviteEmail.trim())) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    setInviteList((previous) => [
      ...previous,
      {
        id: Date.now().toString(),
        name: inviteName.trim(),
        email: inviteEmail.trim().toLowerCase(),
        role: inviteRole.trim(),
        status: "Pending",
      },
    ]);

    setInviteName("");
    setInviteEmail("");
    setInviteRole("");
    setShowInvite(false);

    Alert.alert("Invitation Added", "The invitation is now pending.");
  };

  const renderEmployee = ({ item }) => (
    <View style={viewType === "Grid" ? styles.employeeCard : styles.tableRow}>
      <View style={styles.employeeTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.employeeInfo}>
          <Text style={styles.employeeName}>{item.name}</Text>
          <Text style={styles.employeeRole}>{item.role}</Text>
        </View>

        <View style={styles.activeBadge}>
          <Text style={styles.activeText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Email</Text>
        <Text style={styles.detailValue}>{item.email}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Department</Text>
        <Text style={styles.detailValue}>{item.department}</Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Employee ID</Text>
        <Text style={styles.detailValue}>
          {item.employeeId || "Not assigned"}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <Text style={styles.detailLabel}>Team</Text>
        <Text style={styles.detailValue}>{item.team || "Unassigned"}</Text>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.onlineText}>
          {item.online ? "● Online" : "○ Offline"}
        </Text>
        <Text style={styles.roleTag}>{item.role}</Text>
      </View>
    </View>
  );

  const renderTeam = (team) => {
    const members = employees.filter(
      (person) =>
        team.members.includes(person.id) &&
        (department === "All Departments" ||
          person.department === department) &&
        (!search ||
          person.name.toLowerCase().includes(search.toLowerCase()) ||
          person.email.toLowerCase().includes(search.toLowerCase())),
    );

    if (members.length === 0) return null;

    return (
      <View key={team.id} style={styles.teamCard}>
        <Text style={styles.teamName}>{team.name}</Text>
        <Text style={styles.teamCount}>{members.length} Team Members</Text>

        {members.map((person) => (
          <View key={person.id} style={styles.teamMember}>
            <Text style={styles.employeeName}>{person.name}</Text>
            <Text style={styles.employeeRole}>{person.role}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderInvitation = ({ item }) => (
    <View style={styles.employeeCard}>
      <Text style={styles.employeeName}>{item.name}</Text>
      <Text style={styles.employeeRole}>{item.email}</Text>
      <Text style={styles.detailValue}>Role: {item.role}</Text>
      <View style={styles.pendingBadge}>
        <Text style={styles.pendingText}>Invitation Pending</Text>
      </View>
    </View>
  );

  const renderEmpty = (message) => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{message}</Text>
      <Text style={styles.emptySubtitle}>
        Try changing your search or filter.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.heading}>People & Teams</Text>
          <Text style={styles.subtitle}>
            Manage your organization directory, collaborate across squads, and
            invite teammates to Nexus.
          </Text>
        </View>

        {/* Dashboard count cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{employees.length}</Text>
            <Text style={styles.statLabel}>Total Colleagues</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {employees.filter((person) => person.online).length}
            </Text>
            <Text style={styles.statLabel}>Active on Platform</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{teams.length}</Text>
            <Text style={styles.statLabel}>Functional Teams</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{inviteList.length}</Text>
            <Text style={styles.statLabel}>Pending Invitations</Text>
          </View>
        </View>

        {/* Main tabs */}
        <View style={styles.tabs}>
          {["Directory", "Teams & Squads", "Pending Invites"].map((tab) => (
            <Pressable
              key={tab}
              onPress={() => {
                setActiveTab(tab);
                setSearch("");
              }}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
                {tab === "Directory" && ` (${employees.length})`}
                {tab === "Teams & Squads" && ` (${teams.length})`}
                {tab === "Pending Invites" && ` (${inviteList.length})`}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search */}
        <TextInput
          style={styles.searchInput}
          placeholder="Search colleagues by name, role, email..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
        />

        {/* Filters */}
        <View style={styles.filterRow}>
          <Pressable
            style={styles.filterButton}
            onPress={() => setShowDepartments(true)}
          >
            <Text style={styles.filterText}>{department} ▼</Text>
          </Pressable>

          {activeTab === "Directory" && (
            <View style={styles.viewToggle}>
              <Pressable
                onPress={() => setViewType("Grid")}
                style={[
                  styles.toggleButton,
                  viewType === "Grid" && styles.selectedToggle,
                ]}
              >
                <Text style={styles.toggleText}>Grid</Text>
              </Pressable>

              <Pressable
                onPress={() => setViewType("Table")}
                style={[
                  styles.toggleButton,
                  viewType === "Table" && styles.selectedToggle,
                ]}
              >
                <Text style={styles.toggleText}>Table</Text>
              </Pressable>
            </View>
          )}

          <Pressable
            style={styles.inviteButton}
            onPress={() => setShowInvite(true)}
          >
            <Text style={styles.inviteButtonText}>+ Invite</Text>
          </Pressable>
        </View>

        {/* Directory */}
        {activeTab === "Directory" && (
          <>
            {filteredEmployees.length > 0 ? (
              <FlatList
                key={viewType}
                data={filteredEmployees}
                renderItem={renderEmployee}
                keyExtractor={(item) => item.id}
                numColumns={viewType === "Grid" ? 1 : 1}
                scrollEnabled={false}
              />
            ) : (
              renderEmpty("No members found")
            )}
          </>
        )}

        {/* Teams */}
        {activeTab === "Teams & Squads" && (
          <>
            {teamEmployees.length > 0
              ? teams.map(renderTeam)
              : renderEmpty("No team members found")}
          </>
        )}

        {/* Pending invitations */}
        {activeTab === "Pending Invites" && (
          <>
            {filteredInvitations.length > 0 ? (
              <FlatList
                data={filteredInvitations}
                renderItem={renderInvitation}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            ) : (
              renderEmpty("No pending invitations")
            )}
          </>
        )}
      </ScrollView>

      {/* Department filter modal */}
      <Modal
        visible={showDepartments}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDepartments(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Department</Text>

            {departments.map((item) => (
              <Pressable
                key={item}
                style={styles.modalOption}
                onPress={() => {
                  setDepartment(item);
                  setShowDepartments(false);
                }}
              >
                <Text style={styles.modalOptionText}>{item}</Text>
              </Pressable>
            ))}

            <Pressable onPress={() => setShowDepartments(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Invite person modal */}
      <Modal
        visible={showInvite}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInvite(false)}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Invite Person</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Full Name"
              placeholderTextColor="#999"
              value={inviteName}
              onChangeText={setInviteName}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Email Address"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={inviteEmail}
              onChangeText={setInviteEmail}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Role"
              placeholderTextColor="#999"
              value={inviteRole}
              onChangeText={setInviteRole}
            />

            <Pressable style={styles.inviteButton} onPress={handleInvite}>
              <Text style={styles.inviteButtonText}>Send Invitation</Text>
            </Pressable>

            <Pressable onPress={() => setShowInvite(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
