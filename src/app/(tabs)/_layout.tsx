import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabIcon, type TabIconName } from '@/components/TabIcon';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme/ThemeContext';
import { fonts } from '@/theme/tokens';

const TABS: [TabIconName, string][] = [
  ['hoje', 'Hoje'],
  ['aprender', 'Aprender'],
  ['checkin', 'Check-in'],
  ['comunidade', 'Comunidade'],
  ['voce', 'Você'],
];

export default function TabsLayout() {
  const { data } = useStore();
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  if (!data.profile) return <Redirect href="/boas-vindas" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.primaryText,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 64 + insets.bottom, paddingTop: 6, paddingBottom: insets.bottom + 8 },
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        sceneStyle: { backgroundColor: c.bg },
      }}>
      {TABS.map(([name, title]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <TabIcon name={name} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}
