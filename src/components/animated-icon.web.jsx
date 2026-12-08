import NexusLogo, { NexusLogoLockup } from '@/components/nexus-logo';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

export function AnimatedSplashOverlay({ onComplete }) {
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 550, easing: Easing.inOut(Easing.cubic) });
      setTimeout(() => onComplete?.(), 550);
    }, 5000);

    return () => clearTimeout(timer);
  }, [opacity, onComplete]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View style={[webStyles.splashOverlay, overlayStyle]}>
      <NexusLogoLockup />
    </Animated.View>
  );
}

export function AnimatedIcon() {
  return (
    <View style={styles.container}>
      <NexusLogo size={220} animated />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const webStyles = StyleSheet.create({
  splashOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#080B1F',
  },
});
