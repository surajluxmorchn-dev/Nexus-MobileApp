import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  row: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingLeft: 64,
    paddingRight: 18,
  },
  goalRow: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 88,
    paddingRight: 18,
  },
  rowPressed: {
    backgroundColor: '#26272D',
  },
  label: {
    flex: 1,
    color: '#C4C4C8',
    fontSize: 12,
    fontWeight: '500',
  },
  goalLabel: {
    color: '#C4C4C8',
    fontSize: 12,
    fontWeight: '500',
  },
});
