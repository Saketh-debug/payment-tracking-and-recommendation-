import { Link, Stack } from 'expo-router';
import { View } from 'react-native';
import { Text } from '../components/ui/Text';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <View className="flex-1 items-center justify-center p-4 bg-background">
        <Text variant="heading" className="mb-4">This screen doesn't exist.</Text>
        <Link href="/" className="mt-4 p-4">
          <Text className="text-accent underline font-bold">Go to home screen!</Text>
        </Link>
      </View>
    </>
  );
}
