import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#171A2F",
    paddingHorizontal: 15,
  },

  header: {
    paddingTop: 20,
    paddingBottom: 18,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#B8BED2",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },

  statCard: {
    width: "48%",
    minHeight: 85,
    backgroundColor: "#10121F",
    borderRadius: 12,
    padding: 14,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#292E4A",
  },

  statNumber: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },

  statLabel: {
    color: "#B9BED0",
    fontSize: 11,
    marginTop: 5,
  },

  tabs: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 15,
  },

  tab: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#20243B",
  },

  activeTab: {
    backgroundColor: "#6559E8",
  },

  tabText: {
    color: "#C5C9D9",
    fontSize: 11,
    fontWeight: "600",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  searchInput: {
    height: 45,
    backgroundColor: "#10121F",
    borderWidth: 1,
    borderColor: "#343A58",
    borderRadius: 11,
    paddingHorizontal: 13,
    color: "#FFFFFF",
    fontSize: 12,
    marginBottom: 12,
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 15,
  },

  filterButton: {
    backgroundColor: "#20243B",
    borderWidth: 1,
    borderColor: "#6559E8",
    padding: 10,
    borderRadius: 9,
  },

  filterText: {
    color: "#FFFFFF",
    fontSize: 10,
  },

  viewToggle: {
    flexDirection: "row",
    backgroundColor: "#20243B",
    borderRadius: 9,
    padding: 3,
  },

  toggleButton: {
    paddingVertical: 7,
    paddingHorizontal: 9,
    borderRadius: 7,
  },

  selectedToggle: {
    backgroundColor: "#6559E8",
  },

  toggleText: {
    color: "#FFFFFF",
    fontSize: 10,
  },

  inviteButton: {
    backgroundColor: "#6559E8",
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 9,
    alignItems: "center",
  },

  inviteButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 11,
  },

  employeeCard: {
    backgroundColor: "#191A20",
    borderWidth: 1,
    borderColor: "#343A58",
    borderRadius: 13,
    padding: 14,
    marginBottom: 12,
  },

  tableRow: {
    backgroundColor: "#191A20",
    padding: 14,
    marginBottom: 8,
  },

  employeeTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    gap: 10,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#2999D5",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
  },

  employeeInfo: {
    flex: 1,
  },

  employeeName: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  employeeRole: {
    color: "#B4B8C9",
    fontSize: 11,
    marginTop: 4,
  },

  activeBadge: {
    backgroundColor: "#292E65",
    borderRadius: 15,
    paddingVertical: 5,
    paddingHorizontal: 9,
  },

  activeText: {
    color: "#9DAAFF",
    fontSize: 9,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#30313A",
    gap: 8,
  },

  detailLabel: {
    color: "#9298AC",
    fontSize: 11,
  },

  detailValue: {
    color: "#E8EAF3",
    fontSize: 11,
    flexShrink: 1,
    textAlign: "right",
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },

  onlineText: {
    color: "#69D995",
    fontSize: 10,
  },

  roleTag: {
    color: "#B7A8FF",
    backgroundColor: "#302B55",
    padding: 6,
    borderRadius: 7,
    fontSize: 10,
  },

  teamCard: {
    backgroundColor: "#191A20",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#343A58",
    padding: 15,
    marginBottom: 12,
  },

  teamName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  teamCount: {
    color: "#A6ACBF",
    fontSize: 11,
    marginTop: 5,
    marginBottom: 12,
  },

  teamMember: {
    padding: 12,
    backgroundColor: "#25283B",
    borderRadius: 8,
    marginTop: 7,
  },

  pendingBadge: {
    backgroundColor: "#51401F",
    padding: 8,
    borderRadius: 8,
    marginTop: 12,
    alignSelf: "flex-start",
  },

  pendingText: {
    color: "#F5C76C",
    fontSize: 11,
  },

  emptyState: {
    padding: 35,
    alignItems: "center",
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  emptySubtitle: {
    color: "#A9AEC0",
    fontSize: 11,
    marginTop: 7,
    textAlign: "center",
  },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    padding: 22,
  },

  modalContent: {
    backgroundColor: "#20243B",
    padding: 20,
    borderRadius: 15,
  },

  modalTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 18,
  },

  modalOption: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#343A58",
  },

  modalOptionText: {
    color: "#FFFFFF",
    fontSize: 13,
  },

  modalInput: {
    backgroundColor: "#10121F",
    color: "#FFFFFF",
    borderRadius: 9,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#343A58",
  },

  cancelText: {
    color: "#B7B9D5",
    textAlign: "center",
    marginTop: 15,
  },
});
