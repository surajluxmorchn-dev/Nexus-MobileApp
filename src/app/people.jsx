import { useLocalSearchParams } from "expo-router";
import PeoplePage from "../components/sidebar/people/people.jsx";

export default function PeopleScreen() {
  const { tab } = useLocalSearchParams();
  const tabId = Array.isArray(tab) ? tab[0] : tab;
  const initialTab = {
    members: "Directory",
    teams: "Teams & Squads",
    invitations: "Pending Invites",
  }[tabId] || "Directory";

  return <PeoplePage initialTab={initialTab} />;
}
