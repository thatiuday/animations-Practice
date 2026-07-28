import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useNavigation, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const HEADER_HEIGHT = 64;
const TAB_BAR_HEIGHT = 50;
const COMBINED_HEADER_HEIGHT = HEADER_HEIGHT + TAB_BAR_HEIGHT;

const CATEGORIES = ['All', 'Trending', 'Tech', 'Design', 'AI & ML'];

export default function Level3HideOnScrollScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState(0);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      (navigation as any).openDrawer?.();
    }
  };

  // Shared values for scroll position and header visibility offset
  const scrollY = useSharedValue(0);
  const headerTranslateY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);

  // -----------------------------------------------------------------
  // 📜 1. Directional Scroll Handler (Twitter / Instagram Pattern)
  // -----------------------------------------------------------------
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentY = event.contentOffset.y;
      const diff = currentY - lastScrollY.value;

      // Update scrollY position
      scrollY.value = currentY;

      // Calculate header offset: hide on scroll down, show on scroll up
      if (currentY <= 0) {
        // At the top of list: fully show header
        headerTranslateY.value = withTiming(0, { duration: 200 });
      } else if (diff > 5 && currentY > 50) {
        // Scrolling DOWN -> Hide Top Header & Bottom Bar
        headerTranslateY.value = withTiming(-HEADER_HEIGHT, { duration: 250 });
      } else if (diff < -5) {
        // Scrolling UP -> Reveal Top Header & Bottom Bar
        headerTranslateY.value = withTiming(0, { duration: 200 });
      }

      lastScrollY.value = currentY;
    },
  });

  // -----------------------------------------------------------------
  // 🔝 2. Top Header Hide / Show Animation
  // -----------------------------------------------------------------
  const topHeaderStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: headerTranslateY.value }],
    };
  });

  // -----------------------------------------------------------------
  // 🔻 3. Floating Bottom Navigation Bar Hide / Show Animation
  // -----------------------------------------------------------------
  const bottomBarStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      headerTranslateY.value,
      [-HEADER_HEIGHT, 0],
      [100, 0], // Slide down off-screen when header hides
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }],
    };
  });

  // -----------------------------------------------------------------
  // ⚡ 4. Floating Action Button (FAB) Scale & Slide Animation
  // -----------------------------------------------------------------
  const fabStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      headerTranslateY.value,
      [-HEADER_HEIGHT, 0],
      [0.8, 1],
      Extrapolation.CLAMP
    );

    const translateY = interpolate(
      headerTranslateY.value,
      [-HEADER_HEIGHT, 0],
      [80, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  return (
    <View style={styles.container}>
      {/* 🔝 Floating / Collapsible Top Navigation & Filter Bar */}
      <Animated.View style={[styles.headerContainer, topHeaderStyle]}>
        {/* Top App Header */}
        <View style={styles.topHeader}>
          <Pressable style={styles.iconButton} onPress={handleBack}>
            <MaterialIcons name="arrow-back" size={22} color="#F8FAFC" />
          </Pressable>
          <View style={styles.searchBar}>
            <MaterialIcons name="search" size={20} color="#94A3B8" />
            <Text style={styles.searchText}>Search feed, topics...</Text>
          </View>
          <Pressable style={styles.iconButton}>
            <MaterialIcons name="tune" size={22} color="#F8FAFC" />
          </Pressable>
        </View>

        {/* Sticky Sub-Header Categories / Tabs */}
        <View style={styles.categoryBar}>
          {CATEGORIES.map((cat, idx) => {
            const isActive = activeTab === idx;
            return (
              <Pressable
                key={cat}
                onPress={() => setActiveTab(idx)}
                style={[styles.tabItem, isActive && styles.activeTabItem]}
              >
                <Text
                  style={[styles.tabText, isActive && styles.activeTabText]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>

      {/* 📜 Animated Feed ScrollView */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.feedHeading}>
          Level 3: Directional Hide-On-Scroll (Twitter / Instagram Feed)
        </Text>

        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((item) => (
          <View key={item} style={styles.feedCard}>
            <View style={styles.cardHeader}>
              <View style={styles.avatarPlaceholder}>
                <MaterialIcons name="person" size={20} color="#38BDF8" />
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>Creator #{item}</Text>
                <Text style={styles.userHandle}>@creator_{item} • 2h ago</Text>
              </View>
              <MaterialIcons name="more-horiz" size={20} color="#64748B" />
            </View>

            <Text style={styles.cardBodyText}>
              Directional scroll detection toggles top and bottom navigation bars.
              Scroll DOWN to hide headers & maximize screen space. Scroll UP to
              reveal navigation instantly!
            </Text>

            <View style={styles.cardActions}>
              <View style={styles.actionBtn}>
                <MaterialIcons name="favorite-border" size={18} color="#94A3B8" />
                <Text style={styles.actionCount}>1.2k</Text>
              </View>
              <View style={styles.actionBtn}>
                <MaterialIcons name="chat-bubble-outline" size={18} color="#94A3B8" />
                <Text style={styles.actionCount}>342</Text>
              </View>
              <View style={styles.actionBtn}>
                <MaterialIcons name="repeat" size={18} color="#94A3B8" />
                <Text style={styles.actionCount}>89</Text>
              </View>
              <MaterialIcons name="bookmark-border" size={18} color="#94A3B8" />
            </View>
          </View>
        ))}
      </Animated.ScrollView>

      {/* ⚡ Floating Action Button (FAB) */}
      <Animated.View style={[styles.fab, fabStyle]}>
        <Pressable style={styles.fabInner}>
          <MaterialIcons name="edit" size={24} color="#FFFFFF" />
        </Pressable>
      </Animated.View>

      {/* 🔻 Floating Bottom Navigation Bar */}
      <Animated.View style={[styles.bottomBar, bottomBarStyle]}>
        <Pressable style={styles.bottomNavItem}>
          <MaterialIcons name="home" size={26} color="#38BDF8" />
        </Pressable>
        <Pressable style={styles.bottomNavItem}>
          <MaterialIcons name="explore" size={26} color="#64748B" />
        </Pressable>
        <Pressable style={styles.bottomNavItem}>
          <MaterialIcons name="notifications" size={26} color="#64748B" />
        </Pressable>
        <Pressable style={styles.bottomNavItem}>
          <MaterialIcons name="mail" size={26} color="#64748B" />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  topHeader: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: 40,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 8,
  },
  searchText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBar: {
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  tabItem: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#1E293B',
  },
  activeTabItem: {
    backgroundColor: '#38BDF8',
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#0F172A',
    fontWeight: '700',
  },
  scrollContent: {
    paddingTop: COMBINED_HEADER_HEIGHT + 16,
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  feedHeading: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  feedCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '700',
  },
  userHandle: {
    color: '#64748B',
    fontSize: 12,
  },
  cardBodyText: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionCount: {
    color: '#94A3B8',
    fontSize: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    zIndex: 30,
  },
  fabInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    zIndex: 20,
  },
  bottomNavItem: {
    padding: 10,
  },
});
