import { Slot, useRouter, useSegments } from 'expo-router';
import { View, SafeAreaView } from 'react-native';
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
      <View className="px-4 py-8">
        {/* Progress Dots */}
        <View className="flex-row justify-center gap-2 mb-12">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              className={\`h-2 rounded-full \${
                i + 1 === currentStep ? "w-8 bg-accent" : "w-2 bg-surfaceElevated"
              }\`}
            />
          ))}
        </View>
        <Slot />
      </View>
    </SafeAreaView>
  );
}
