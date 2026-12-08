import { Orbitron_900Black } from '@expo-google-fonts/orbitron';
import { useFonts } from 'expo-font';
import { useEffect, useId } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { styles } from './nexus-logo.styles';

const VIEWBOX_SIZE = 416;
const ORBIT_X_RADIUS = 180;
const ORBIT_Y_RADIUS = 58;
const ORBIT_ANGLE = (12 * Math.PI) / 180;

export default function NexusLogo({ size = 46, animated = false }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const orbit = useSharedValue(0);

  useEffect(() => {
    if (animated) {
      orbit.value = withRepeat(
        withTiming(1, { duration: 5000, easing: Easing.linear }),
        -1,
        false,
      );
    }
  }, [animated, orbit]);

  const dotStyle = useAnimatedStyle(() => {
    const angle = orbit.value * Math.PI * 2;
    const orbitX = ORBIT_X_RADIUS * Math.cos(angle);
    const orbitY = ORBIT_Y_RADIUS * Math.sin(angle);

    return {
      transform: [
        {
          translateX: ((orbitX * Math.cos(ORBIT_ANGLE)) + (orbitY * Math.sin(ORBIT_ANGLE))) * (size / VIEWBOX_SIZE),
        },
        {
          translateY: ((-orbitX * Math.sin(ORBIT_ANGLE)) + (orbitY * Math.cos(ORBIT_ANGLE))) * (size / VIEWBOX_SIZE),
        },
      ],
    };
  });

  const dotSize = (48 * size) / VIEWBOX_SIZE;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width="100%" height="100%" viewBox="0 0 416 416">
        <Defs>
          <LinearGradient id={`nexusOrbitGradient-${gradientId}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#8B2CF5" />
            <Stop offset="0.55" stopColor="#7DD3FC" />
            <Stop offset="1" stopColor="#6D3BF0" />
          </LinearGradient>
          <LinearGradient id={`nexusMarkGradient-${gradientId}`} x1="0.1" y1="1" x2="0.9" y2="0">
            <Stop offset="0" stopColor="#7DD3FC" />
            <Stop offset="0.5" stopColor="#6D3BF0" />
            <Stop offset="1" stopColor="#C566F5" />
          </LinearGradient>
        </Defs>
        <Ellipse
          cx="213"
          cy="235"
          rx="180"
          ry="58"
          fill="none"
          stroke={`url(#nexusOrbitGradient-${gradientId})`}
          strokeWidth="5"
          transform="rotate(-12 213 235)"
        />
        <Path
          d="M133 335V115L283 315V105"
          fill="none"
          stroke={`url(#nexusMarkGradient-${gradientId})`}
          strokeWidth="52"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {!animated ? (
          <Circle cx="389" cy="197" r="13" fill="#E9D5FF" />
        ) : null}
      </Svg>
      {animated ? (
        <Animated.View
          style={[
            styles.orbitDot,
            {
              width: dotSize,
              height: dotSize,
              left: (size - dotSize) / 2,
              top: (size - dotSize) / 2,
              borderRadius: dotSize / 2,
            },
            dotStyle,
          ]}
        >
          <View style={styles.orbitDotCore} />
        </Animated.View>
      ) : null}
    </View>
  );
}

export function NexusLogoLockup() {
  const { width, height } = useWindowDimensions();
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [fontsLoaded] = useFonts({ Orbitron_900Black });
  const entry = useSharedValue(0);
  const wordmark = useSharedValue(0);
  const bar = useSharedValue(0);
  const flash = useSharedValue(0);
  const bolts = useSharedValue(0);
  const logoSize = Math.min(400, width * 0.68, height * 0.7);
  const wordmarkSize = Math.max(26, Math.min(52, logoSize * 0.13));
  const barWidth = logoSize * 0.4;

  useEffect(() => {
    entry.value = withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) });
    wordmark.value = withDelay(1000, withTiming(1, { duration: 700 }));
    bar.value = withDelay(2000, withTiming(1, { duration: 900 }));
    flash.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(0.9, { duration: 80 }),
          withTiming(0, { duration: 160 }),
          withTiming(0.5, { duration: 120 }),
          withTiming(0, { duration: 180 }),
          withTiming(0, { duration: 3460 }),
        ),
        -1,
        false,
      ),
    );
    bolts.value = withDelay(
      1000,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 200 }),
          withTiming(0.3, { duration: 160 }),
          withTiming(1, { duration: 160 }),
          withTiming(0, { duration: 200 }),
          withTiming(0, { duration: 3280 }),
        ),
        -1,
        false,
      ),
    );
  }, [bar, bolts, entry, flash, wordmark]);

  const entryStyle = useAnimatedStyle(() => ({
    opacity: entry.value,
    transform: [{ scale: 0.82 + (entry.value * 0.18) }],
  }));
  const wordmarkStyle = useAnimatedStyle(() => ({
    opacity: wordmark.value,
    transform: [{ translateY: 28 * (1 - wordmark.value) }],
  }));
  const barStyle = useAnimatedStyle(() => ({
    width: barWidth * bar.value,
    opacity: bar.value,
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value }));
  const boltStyle = useAnimatedStyle(() => ({ opacity: bolts.value }));

  return (
    <View style={styles.lockupCanvas}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, flashStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
          <Defs>
            <RadialGradient id={`nexusFlash-${gradientId}`} cx="50%" cy="82%" r="70%">
              <Stop offset="0" stopColor="#7DD3FC" stopOpacity="0.6" />
              <Stop offset="0.4" stopColor="#8B2CF5" stopOpacity="0.25" />
              <Stop offset="1" stopColor="#080B1F" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="600" height="600" fill={`url(#nexusFlash-${gradientId})`} />
        </Svg>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, boltStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
          <Path d="M36 498L74 476L88 506L118 482L134 498" fill="none" stroke="#7DD3FC" strokeWidth="9" opacity="0.24" />
          <Path d="M564 498L526 476L512 506L482 482L466 498" fill="none" stroke="#7DD3FC" strokeWidth="9" opacity="0.24" />
          <Path d="M36 498L74 476L88 506L118 482L134 498" fill="none" stroke="#D7F4FF" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <Path d="M564 498L526 476L512 506L482 482L466 498" fill="none" stroke="#D7F4FF" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <View style={styles.lockup}>
        <Animated.View style={entryStyle}>
          <NexusLogo size={logoSize} animated />
        </Animated.View>
        <Animated.Text
          style={[
            styles.wordmark,
            {
              fontFamily: fontsLoaded ? 'Orbitron_900Black' : undefined,
              fontSize: wordmarkSize,
              lineHeight: wordmarkSize * 1.12,
              letterSpacing: wordmarkSize * 0.2,
              paddingLeft: wordmarkSize * 0.2,
            },
            wordmarkStyle,
          ]}
        >
          Nexus
        </Animated.Text>
        <Animated.View style={[styles.barClip, { width: barWidth }, barStyle]}>
          <Svg width={barWidth} height={3} viewBox={`0 0 ${barWidth} 3`}>
            <Defs>
              <LinearGradient id={`nexusBar-${gradientId}`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#8B2CF5" />
                <Stop offset="0.55" stopColor="#7DD3FC" />
                <Stop offset="1" stopColor="#C566F5" />
              </LinearGradient>
            </Defs>
            <Rect width={barWidth} height="3" rx="1.5" fill={`url(#nexusBar-${gradientId})`} />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}
