import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';

export default function SupportButton() {
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === '/chat' || pathname === '/inbox') return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Contact support"
      onPress={() => router.push('/chat')}
      style={styles.button}
    >
      <SymbolView
        name={{ ios: 'quote.bubble', android: 'question_answer', web: 'question_answer' }}
        size={34}
        tintColor="#FFFFFF"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    zIndex: 1000,
    width: 74,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 37,
    backgroundColor: '#38549F',
    elevation: 10,
  },
});
