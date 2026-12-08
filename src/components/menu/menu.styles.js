import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 70,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 20,
    flexDirection: 'row',
  },
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
  },
  drawer: {
    width: '80%',
    maxWidth: 420,
    minWidth: 250,
    backgroundColor: '#191A1F',
    borderLeftWidth: 1,
    borderColor: '#414147',
  },
  drawerContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  row: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#303136',
  },
  rowPressed: {
    backgroundColor: '#26272D',
  },
  rowActive: {
    backgroundColor: '#4C68DA',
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
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
    paddingLeft: 64,
    paddingRight: 18,
  },
  submenuRowPressed: {
    backgroundColor: '#26272D',
  },
  submenuRowSelected: {
    backgroundColor: '#30344A',
  },
  submenuLabel: {
    color: '#C4C4C8',
    fontSize: 16,
    fontWeight: '600',
  },
  accountSection: {
    borderTopWidth: 1,
    borderTopColor: '#303136',
  },
  avatar: {
    width: 31,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#9914BA',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  rowEndSpacer: {
    width: 18,
  },
});
