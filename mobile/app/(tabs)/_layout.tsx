import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';

import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

type SymbolName = ComponentProps<typeof SymbolView>['name'];

const TABS: { name: string; title: string; icon: SymbolName }[] = [
  { name: 'index', title: 'Hoy', icon: { ios: 'sun.max', android: 'today', web: 'today' } },
  { name: 'grammar', title: 'Grammar', icon: { ios: 'book', android: 'menu_book', web: 'menu_book' } },
  { name: 'writing', title: 'Writing', icon: { ios: 'pencil', android: 'edit', web: 'edit' } },
  { name: 'speaking', title: 'Speaking', icon: { ios: 'mic', android: 'mic', web: 'mic' } },
  { name: 'progress', title: 'Progreso', icon: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' } },
];

export default function TabLayout() {
  const c = Colors[useColorScheme() ?? 'light'];
  const showHeader = useClientOnlyValue(false, true);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.tabIconSelected,
        tabBarInactiveTintColor: c.tabIconDefault,
        tabBarStyle: { backgroundColor: c.background, borderTopColor: c.line },
        headerStyle: { backgroundColor: c.background },
        headerTintColor: c.text,
        headerShown: showHeader,
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            headerTitle: t.name === 'index' ? 'Fluent Path' : t.title,
            tabBarIcon: ({ color }) => <SymbolView name={t.icon} tintColor={color} size={26} />,
          }}
        />
      ))}
    </Tabs>
  );
}
