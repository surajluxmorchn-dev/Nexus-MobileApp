import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  row: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#303136',
  },
  rowActive: {
    backgroundColor: '#4C68DA',
  },
  rowPressed: {
    backgroundColor: '#26272D',
  },
  rowLabel: {
    flex: 1,
    color: '#F7F7F9',
    fontSize: 16,
    fontWeight: '700',
  },
  submenu: {
    backgroundColor: '#191A1F',
    borderBottomWidth: 1,
    borderBottomColor: '#303136',
  },
  submenuRow: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 64,
    paddingRight: 18,
  },
  goalRow: {
    gap: 14,
    paddingLeft: 88,
  },
  submenuRowPressed: {
    backgroundColor: '#26272D',
  },
  submenuRowSelected: {
    backgroundColor: '#30344A',
  },
  submenuLabel: {
    color: '#C4C4C8',
    fontSize: 12,
    fontWeight: '500',
  },
});
