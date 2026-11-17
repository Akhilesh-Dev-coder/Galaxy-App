import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet, View } from 'react-native';
import { Colors, Spacing, Layout } from '../../src/constants';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.burgundy,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.activeIconWrapper]}>
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={22}
                color={focused ? Colors.burgundy : (color as string)}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="stitching/index"
        options={{
          title: 'Stitching',
          tabBarLabel: 'Stitching',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.activeIconWrapper]}>
              <Ionicons
                name={focused ? 'cut' : 'cut-outline'}
                size={22}
                color={focused ? Colors.burgundy : (color as string)}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="stock/index"
        options={{
          title: 'Stock',
          tabBarLabel: 'Stock',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.activeIconWrapper]}>
              <Ionicons
                name={focused ? 'shirt' : 'shirt-outline'}
                size={22}
                color={focused ? Colors.burgundy : (color as string)}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="customers/index"
        options={{
          title: 'Customers',
          tabBarLabel: 'Customers',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.activeIconWrapper]}>
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={22}
                color={focused ? Colors.burgundy : (color as string)}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="money/index"
        options={{
          title: 'Money',
          tabBarLabel: 'Money',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrapper, focused && styles.activeIconWrapper]}>
              <Ionicons
                name={focused ? 'wallet' : 'wallet-outline'}
                size={22}
                color={focused ? Colors.burgundy : (color as string)}
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    height: Platform.OS === 'android' ? 68 : 88,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'android' ? 8 : 28,
    elevation: 8,
  },
  tabBarItem: {
    paddingVertical: 2,
  },
  iconWrapper: {
    width: 44,
    height: 30,
    borderRadius: Layout.borderRadiusPill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIconWrapper: {
    backgroundColor: Colors.burgundySoft,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
