import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import MapScreen from './app/index';
import AlertsScreen from './app/alerts';
import ChatScreen from './app/chat';
import StatsScreen from './app/stats';

const Stack = createNativeStackNavigator();

const theme = {
  ...DefaultTheme,
  colors: { 
    ...DefaultTheme.colors, 
    background: '#0b1c16', text: '#e5efe9', card: '#0b1c16', border: '#1e3a31' }
};

export default function App() {
  return (
    <NavigationContainer theme={theme}>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerStyle:{ backgroundColor:'#0b1c16' }, headerTintColor:'#e5efe9' }}>
        <Stack.Screen name="TAK Shield" component={MapScreen} />
        <Stack.Screen name="Alerts" component={AlertsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Stats" component={StatsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

