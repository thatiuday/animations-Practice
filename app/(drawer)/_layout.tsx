import { Drawer } from 'expo-router/drawer';
import React from 'react';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWindowDimensions } from 'react-native';

export const unstable_settings = {
  initialRouteName: 'home',
};

export default function DrawerLayout() {
  const colorScheme = useColorScheme();
  const activeColor = Colors[colorScheme ?? 'light'].tint;
  const { width: windowWidth } = useWindowDimensions();
  const drawerWidth = windowWidth * 0.9;

  return (
    <Drawer
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: activeColor,
        drawerStyle: {
          width: drawerWidth,
        },
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '500',
        },
      }}>
      <Drawer.Screen
        name="home"
        options={{
          drawerLabel: 'Home',
          title: 'Home',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="house.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="cibil-score"
        options={{
          drawerLabel: 'CIBIL Credit Score Graph',
          title: 'CIBIL Score',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="level4-svg-layout"
        options={{
          drawerLabel: 'Level 4: SVG & Layout Morphing',
          title: 'Level 4: SVG & Layout',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="level3-scroll"
        options={{
          drawerLabel: 'Level 3 Scroll (Collapsible Header)',
          title: 'Level 3: Collapsible Scroll',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="level3-hide-on-scroll"
        options={{
          drawerLabel: 'Level 3 Hide on Scroll (Twitter/IG)',
          title: 'Level 3: Directional Hide-on-Scroll',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="tinder-fling"
        options={{
          drawerLabel: 'Tinder Swipe Fling',
          title: 'Tinder Fling Card',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="level2-gestures"
        options={{
          drawerLabel: 'Level 2 Gestures',
          title: 'Level 2: Gesture Physics',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="animations"
        options={{
          drawerLabel: 'Level 1 Animations',
          title: 'Level 1 Playground',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="gearshape.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="explore"
        options={{
          drawerLabel: 'Explore',
          title: 'Explore',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="paperplane.fill" color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="profile"
        options={{
          drawerLabel: 'Profile',
          title: 'User Profile',
          drawerIcon: ({ color, size }) => (
            <IconSymbol size={size || 24} name="person.fill" color={color} />
          ),
        }}
      />
    </Drawer>
  );
}
