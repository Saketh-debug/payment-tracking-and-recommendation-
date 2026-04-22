import React, { useState, useEffect } from 'react';
import { View, TextInput, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/ui/Text';
import { Button } from '../components/ui/Button';
import { useRouter } from 'expo-router';
import { LLM_PROVIDERS, LLMProvider } from '../constants/llmProviders';
import { getActiveLLMConfig, setLLMConfig, testLLMConnection } from '../llm/client';
import { useFinanceStore } from '../store/useFinanceStore';
import { formatRupees } from '../utils/currency';
import { Card } from '../components/ui/Card';
import { MaterialIcons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const router = useRouter();
  const { profile, activePlan } = useFinanceStore();
  
  const [provider, setProvider] = useState<LLMProvider>('anthropic');
  const [model, setModel] = useState<string>('');
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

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

  const handleTest = async () => {
    setIsTesting(true);
    try {
      const response = await testLLMConnection(provider, model, apiKey);
      Alert.alert('Connection looks good', response || 'connected');
    } catch (e: any) {
      Alert.alert('Connection failed', e?.message || 'Unable to reach the selected provider.');
    } finally {
      setIsTesting(false);
    }
  };

  const selectedProviderConfig = LLM_PROVIDERS[provider];

  return (
    <SafeAreaView className="flex-1 bg-background relative">
      <View className="flex-row items-center justify-between p-4 border-b border-border">
         <Button variant="secondary" size="sm" onPress={() => router.back()}>
           Back
         </Button>
         <Text variant="heading" className="text-center">Settings</Text>
         <Button variant="primary" size="sm" onPress={handleSave} isLoading={isLoading}>
           Save
         </Button>
      </View>

      <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
        {profile && (
          <Card className="mb-8">
            <View className="flex-row items-center mb-4">
              <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-background">
                <MaterialIcons name="account-balance-wallet" size={20} color="#3DDC97" />
              </View>
              <View>
                <Text>Financial Plan</Text>
                <Text variant="muted">Current app assumptions</Text>
              </View>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text>Current Balance</Text>
              <Text>{formatRupees(profile.currentBalance)}</Text>
            </View>
            <View className="flex-row justify-between mb-3">
              <Text>Savings Goal</Text>
              <Text>{formatRupees(profile.savingsGoal)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text>Time Horizon</Text>
              <Text>{profile.timeHorizonMonths} months</Text>
            </View>
            {activePlan ? (
              <View className="mt-4 rounded-2xl bg-background p-4">
                <Text variant="muted" className="mb-1">Current monthly limit</Text>
                <Text>{formatRupees(activePlan.monthlySpendingLimit)}</Text>
              </View>
            ) : null}
          </Card>
        )}

        <View className="mb-8">
          <Text variant="label" className="normal-case tracking-normal text-textMuted mb-3">AI Advisor Settings</Text>
          <Card className="mb-4">
            <Text className="mb-3">Provider</Text>
            <View className="gap-3">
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
          </Card>

          <Card className="mb-4">
            <Text className="mb-3">Model</Text>
            <View className="flex-row flex-wrap gap-2">
              {selectedProviderConfig.models.map(m => (
                <Button 
                  key={m} 
                  variant={model === m ? 'primary' : 'secondary'} 
                  size="sm"
                  onPress={() => setModel(m)}
                >
                  {m}
                </Button>
              ))}
            </View>
          </Card>

          <Card>
            <Text className="mb-3">API Key</Text>
            <TextInput
              className="bg-background p-4 rounded-[22px] text-textPrimary border border-border mb-4"
              placeholder={`Enter ${selectedProviderConfig.name} API Key`}
              placeholderTextColor="#6C7C93"
              secureTextEntry
              value={apiKey}
              onChangeText={setApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text variant="muted" className="mb-4">
              Keys are stored on-device with SecureStore. Only the currently selected provider is used for advice and chat.
            </Text>
            <Button variant="secondary" onPress={handleTest} isLoading={isTesting}>
              Test connection
            </Button>
          </Card>
        </View>

        <Card>
          <Text className="mb-2">Data reset</Text>
          <Text className="text-textSecondary mb-4">
            Reset all local data is not wired yet. Right now the app can save, read, replan, and chat, but it does not include a safe in-app wipe flow.
          </Text>
          <View className="rounded-2xl border border-danger/40 bg-background p-4">
            <Text className="text-danger">Incomplete from the original plan</Text>
          </View>
        </Card>

      </ScrollView>
    </SafeAreaView>
  );
}
