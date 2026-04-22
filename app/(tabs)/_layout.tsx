import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: '#0B1627',
          borderTopColor: '#0B1627',
          paddingBottom: 12,
          paddingTop: 10,
          paddingHorizontal: 10,
          height: 82,
        },
        tabBarActiveTintColor: '#3DDC97',
        tabBarInactiveTintColor: '#6C7C93',
        tabBarLabelStyle: {
          fontSize: 11,
          fontFamily: 'Inter_500Medium',
          marginTop: 3,
        },
        tabBarItemStyle: {
          borderRadius: 20,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name={focused ? 'dashboard' : 'dashboard-customize'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="check"
        options={{
          title: 'Check',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name={focused ? 'task-alt' : 'price-check'} size={26} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name={focused ? 'insights' : 'query-stats'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <MaterialIcons name={focused ? 'forum' : 'chat-bubble-outline'} size={24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
