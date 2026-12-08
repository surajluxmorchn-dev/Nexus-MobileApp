import NexusLogo, { NexusLogoLockup } from '@/components/nexus-logo';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    Easing,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
      <NexusLogo size={220} animated />
    </View>
  );
}

export function AnimatedSplashOverlay({ onComplete }) {
  const [visible, setVisible] = useState(true);
  const opacity = useSharedValue(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 550, easing: Easing.inOut(Easing.cubic) }, (finished) => {
        if (finished) {
          runOnJS(setVisible)(false);
          if (onComplete) runOnJS(onComplete)();
        }
      });
    }, 5000);

    return () => clearTimeout(timer);
  }, [opacity, onComplete]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  if (!visible) return null;

  return (
    <Animated.View
      onLayout={() => {
        SplashScreen.hideAsync();
      }}
      style={[styles.splashOverlay, overlayStyle]}>
      <NexusLogoLockup />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#080B1F',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
