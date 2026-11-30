import { Tabs } from 'expo-router';
import React from 'react';

import { LuizenTabBar } from '../../components/TabBar';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <LuizenTabBar
          state={props.state as never}
          navigation={props.navigation as never}
        />
      )}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar' }} />
      <Tabs.Screen name="mi-lista" options={{ title: 'Mi lista' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
