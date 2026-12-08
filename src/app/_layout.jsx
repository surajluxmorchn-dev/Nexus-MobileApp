import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import SupportButton from '@/components/support-button';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <ThemeProvider value={DarkTheme}>
      <View style={styles.appShell}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#171A2F' } }} />
        <SupportButton />
        {showSplash ? <AnimatedSplashOverlay onComplete={() => setShowSplash(false)} /> : null}
      </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  appShell: {
    flex: 1,
  },
});
