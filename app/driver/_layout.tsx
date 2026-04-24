import { Tabs, Redirect } from 'expo-router';
import { Platform } from 'react-native';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

export default function DriverLayout() {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user || user.role !== 'driver') {
    return <Redirect href="/auth/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          ... (typeof colors.tabBar === 'object' ? colors.tabBar : { backgroundColor: colors.tabBar }),
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
          position: 'absolute' as const,
          height: 83,
          paddingBottom: Platform.OS === 'ios' ? 34 : 0,
          width: '100%',
          left: 0,
          right: 0,
          paddingHorizontal: 0,
        },
        tabBarItemStyle: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: -2,
        },
        tabBarIconStyle: {
          marginBottom: -2,
          justifyContent: 'center',
        },

      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, size }) => <Icon name="Home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Commandes',
          tabBarIcon: ({ color, size }) => <Icon name="Package" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Carte',
          tabBarIcon: ({ color, size }) => <Icon name="MapPin" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          title: 'Gains',
          tabBarIcon: ({ color, size }) => <Icon name="Wallet" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <Icon name="User" size={size} color={color} />,
        }}
      />

      {/* Pages cachées des tabs */}
      <Tabs.Screen
        name="order/[id]"
        options={{
          tabBarButton: () => null,
        }}
      />
      <Tabs.Screen
        name="badges"
        options={{
          tabBarButton: () => null,
        }}
      />
    </Tabs>
  );
}
