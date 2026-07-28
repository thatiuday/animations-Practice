import React from 'react';
import { StyleSheet, Pressable, View } from 'react-native';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Collapsible } from '@/components/ui/collapsible';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ExploreScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleOpenDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <View style={styles.container}>
      {/* 🟢 Navigation Drawer Menu Icon */}
      <Pressable
        style={[styles.menuButton, { top: Math.max(insets.top + 8, 44) }]}
        onPress={handleOpenDrawer}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        <MaterialIcons name="menu" size={24} color="#FFFFFF" />
      </Pressable>

      <ParallaxScrollView
        headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
        headerImage={
          <IconSymbol
            size={310}
            color="#808080"
            name="paperplane.fill"
            style={styles.headerImage}
          />
        }>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title">Explore Screen</ThemedText>
        </ThemedView>
        <ThemedText>This screen is accessible directly from your Drawer Navigation menu.</ThemedText>
        
        <Collapsible title="Drawer Architecture">
          <ThemedText>
            The layout is defined in `app/(drawer)/_layout.tsx` using `expo-router/drawer`.
          </ThemedText>
        </Collapsible>

        <Collapsible title="Gesture Handler">
          <ThemedText>
            `GestureHandlerRootView` is configured at the root in `app/_layout.tsx` for smooth swipe gestures.
          </ThemedText>
        </Collapsible>
      </ParallaxScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  menuButton: {
    position: 'absolute',
    left: 16,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
});
