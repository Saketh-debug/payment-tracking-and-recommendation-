import React, { useState, useEffect } from 'react';
import { View, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/ui/Text';
import { Button } from '../components/ui/Button';
import { useRouter } from 'expo-router';
import { LLM_PROVIDERS, LLMProvider } from '../constants/llmProviders';
import { getActiveLLMConfig, setLLMConfig } from '../llm/client';
import { useFinanceStore } from '../store/useFinanceStore';
import { formatRupees } from '../utils/currency';

export default function SettingsScreen() {
  const router = useRouter();
  const { profile, activePlan } = useFinanceStore();
  
  const [provider, setProvider] = useState<LLMProvider>('anthropic');
  const [model, setModel] = useState<string>('');
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const config = await getActiveLLMConfig();
      setProvider(config.provider.id);
      setModel(config.model);
      setApiKey(config.apiKey || '');
    }
    load();
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await setLLMConfig(provider, model, apiKey);
      Alert.alert('Saved', 'Settings have been updated');
      router.back();
    } catch (e) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedProviderConfig = LLM_PROVIDERS[provider];

  return (
    <SafeAreaView className="flex-1 bg-surfaceElevated relative">
      <View className="flex-row items-center p-4 border-b border-border">
         <Button variant="ghost" size="sm" onPress={() => router.back()}>
           <Text>Cancel</Text>
         </Button>
         <Text variant="heading" className="flex-1 text-center">Settings</Text>
         <Button variant="ghost" size="sm" onPress={handleSave} isLoading={isLoading}>
           <Text>Save</Text>
         </Button>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        
        {/* Profile Info (Read Only for now, except balance could be modified here) */}
        {profile && (
          <View className="mb-8">
            <Text variant="label" className="text-textMuted mb-2 uppercase">Financial Plan</Text>
            <View className="bg-surface rounded-xl p-4 border border-border">
              <View className="flex-row justify-between mb-2">
                <Text>Current Balance</Text>
                <Text className="font-bold">{formatRupees(profile.currentBalance)}</Text>
              </View>
              <View className="flex-row justify-between mb-2">
                <Text>Savings Goal</Text>
                <Text className="font-bold">{formatRupees(profile.savingsGoal)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text>Time Horizon</Text>
                <Text className="font-bold">{profile.timeHorizonMonths} months</Text>
              </View>
            </View>
          </View>
        )}

        {/* AI Provider Config */}
        <View className="mb-8">
          <Text variant="label" className="text-textMuted mb-2 uppercase">AI Advisor Settings</Text>
          <View className="bg-surface rounded-xl border border-border overflow-hidden">
            
            <View className="border-b border-border p-4">
              <Text className="mb-2">Provider</Text>
              <View className="flex-row flex-wrap gap-2">
                {(Object.keys(LLM_PROVIDERS) as LLMProvider[]).map(p => (
                  <Button 
                    key={p} 
                    variant={provider === p ? 'primary' : 'secondary'} 
                    size="sm"
                    onPress={() => {
                      setProvider(p);
                      setModel(LLM_PROVIDERS[p].models[0]);
                    }}
                  >
                    {LLM_PROVIDERS[p].name}
                  </Button>
                ))}
              </View>
            </View>

            <View className="border-b border-border p-4">
              <Text className="mb-2">Model</Text>
              <View className="flex-row flex-wrap gap-2">
                {selectedProviderConfig.models.map(m => (
                  <Button 
                    key={m} 
                    variant={model === m ? 'primary' : 'secondary'} 
                    size="sm"
                    onPress={() => setModel(m)}
                  >
                    {m.replace(provider+'-', '')}
                  </Button>
                ))}
              </View>
            </View>

            <View className="p-4">
              <Text className="mb-2">API Key</Text>
              <TextInput
                className="bg-surfaceElevated p-3 rounded-lg text-textPrimary border border-border"
                placeholder={\`Enter \${selectedProviderConfig.name} API Key\`}
                placeholderTextColor="#555555"
                secureTextEntry
                value={apiKey}
                onChangeText={setApiKey}
              />
            </View>

          </View>
        </View>

        <Button variant="secondary" className="border-danger/50 mt-4 mx-4">
          <Text className="text-danger">Reset All Data</Text>
        </Button>

      </ScrollView>
    </SafeAreaView>
  );
}
