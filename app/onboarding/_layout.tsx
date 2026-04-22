import { Slot, useRouter, useSegments } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/ui/Text';

export default function OnboardingLayout() {
  const segments = useSegments();
  // Simple way to extract current step from path
  const currentStepString = segments[segments.length - 1]; // e.g. "step1-balance"
  const stepMatch = currentStepString.match(/step(\d)/);
  const currentStep = stepMatch ? parseInt(stepMatch[1], 10) : 1;

  const totalSteps = 5;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-4 py-6">
        <View className="mb-10">
          <Text variant="label" className="normal-case tracking-normal text-textMuted mb-2">
            Setup {currentStep} of {totalSteps}
          </Text>
          <Text variant="heading" className="mb-4">Build your spending guardrails</Text>
          <Text className="text-textSecondary">
            This takes a minute and creates the baseline plan the app uses for warnings and projections.
          </Text>
        </View>

        <View className="flex-row justify-center gap-2 mb-10">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              className={`h-2 rounded-full ${
                i + 1 === currentStep ? "w-10 bg-accent" : i + 1 < currentStep ? "w-5 bg-info" : "w-2 bg-surfaceElevated"
              }`}
            />
          ))}
        </View>
        <Slot />
      </View>
    </SafeAreaView>
  );
}
