import { Tabs, Redirect } from 'expo-router';
import { Platform } from 'react-native';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

export default function AdminLayout() {
  const { colors } = useTheme();
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || (!user || user.role !== 'admin')) {
    return <Redirect href="/auth/login-admin" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          ...(typeof colors.tabBar === 'object' ? colors.tabBar : {}),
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
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Icon name="Home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: 'Utilisateurs',
          tabBarIcon: ({ color, size }) => <Icon name="Users" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Commandes',
          tabBarIcon: ({ color, size }) => <Icon name="ShoppingBag" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Produits',
          tabBarIcon: ({ color, size }) => <Icon name="Package" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: 'Paiements',
          tabBarIcon: ({ color, size }) => <Icon name="DollarSign" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="badges"
        options={{
          title: 'Badges',
          tabBarIcon: ({ color, size }) => <Icon name="Award" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="moderation"
        options={{
          title: 'Modération',
          tabBarIcon: ({ color, size }) => <Icon name="Lock" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notifications',
          tabBarIcon: ({ color, size }) => <Icon name="Mail" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ color, size }) => <Icon name="BarChart3" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Paramètres',
          tabBarIcon: ({ color, size }) => <Icon name="Edit2" size={size} color={color} />,
        }}
      />

      <Tabs.Screen
        name="seed-data"
        options={{
          title: 'Seed Data',
          tabBarIcon: ({ color, size }) => <Icon name="Database" size={size} color={color} />,
        }}
      />
      {/* Nouvelles pages cachées tabs */}
    </Tabs>
  );
}

