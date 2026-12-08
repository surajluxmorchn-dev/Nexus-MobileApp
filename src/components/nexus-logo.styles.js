import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitDot: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(197, 102, 245, 0.3)',
  },
  orbitDotCore: {
    width: '54%',
    height: '54%',
    borderRadius: 999,
    backgroundColor: '#E9D5FF',
  },
  lockupCanvas: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#080B1F',
  },
  lockup: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  wordmark: {
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(125, 211, 252, 0.7)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  barClip: {
    height: 3,
    overflow: 'hidden',
    borderRadius: 2,
  },
});