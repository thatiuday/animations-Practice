import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useNavigation, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

const HEADER_MAX_HEIGHT = 220;
const HEADER_MIN_HEIGHT = 70;
const SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

export default function Level3ScrollScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const scrollY = useSharedValue(0);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      (navigation as any).openDrawer?.();
    }
  };

  // -----------------------------------------------------------------
  // 📜 1. UI Thread Animated Scroll Handler
  // -----------------------------------------------------------------
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // -----------------------------------------------------------------
  // 🎨 2. Collapsible Header Animated Style
  // -----------------------------------------------------------------
  const headerAnimatedStyle = useAnimatedStyle(() => {
    const height = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
      Extrapolation.CLAMP
    );

    const backgroundColor = interpolateColor(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      ['#1E293B', '#0F172A']
    );

    return {
      height,
      backgroundColor,
    };
  });

  // -----------------------------------------------------------------
  // 🖼️ 3. Parallax Hero Image Style (Moves at 0.5x speed)
  // -----------------------------------------------------------------
  const parallaxStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [0, -SCROLL_DISTANCE * 0.5], // Moves slower for parallax depth
      Extrapolation.CLAMP
    );

    
    const opacity = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE * 0.7],
      [1, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }],
      opacity,
    };
  });

  // -----------------------------------------------------------------
  // 👤 4. Shrinking & Gliding Avatar Style
  // -----------------------------------------------------------------
  const avatarStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [1, 0.5], // Shrinks to half size
      Extrapolation.CLAMP
    );

    const translateY = interpolate(
      scrollY.value,
      [0, SCROLL_DISTANCE],
      [0, -10],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  // -----------------------------------------------------------------
  // 🔤 5. Title Fade-In Style inside Top Navigation Bar
  // -----------------------------------------------------------------
  const navTitleStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [SCROLL_DISTANCE * 0.5, SCROLL_DISTANCE],
      [0, 1], // Fades in as user scrolls down
      Extrapolation.CLAMP
    );

    return { opacity };
  });

  return (
    <View style={styles.container}>
      {/* 🟢 Animated Collapsible Sticky Header */}
      <Animated.View style={[styles.header, headerAnimatedStyle]}>
        {/* ⬅️ Sticky Back Arrow Button */}
        <Pressable
          style={styles.backButton}
          onPress={handleBack}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>

        {/* Parallax Hero Content */}
        <Animated.View style={[styles.heroContent, parallaxStyle]}>
          <Animated.View style={[styles.avatar, avatarStyle]}>
            <MaterialIcons name="person" size={40} color="#FFFFFF" />
          </Animated.View>
          <Text style={styles.heroRole}>Animation Showcase</Text>
        </Animated.View>

        {/* Sticky Nav Title (Fades in when collapsed) */}
        <Animated.View style={[styles.navBarTitle, navTitleStyle]}>
          <Text style={styles.navTitleText}>Collapsible Header</Text>
        </Animated.View>
      </Animated.View>

      {/* 📜 Animated ScrollView */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16} // 60/120fps smooth tracking
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.sectionHeader}>Level 3: Scroll & Layout Orchestration</Text>

        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((item) => (
          <View key={item} style={styles.card}>
            <View style={styles.cardIconBox}>
              <MaterialIcons name="layers" size={24} color="#38BDF8" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Scroll Orchestration Item #{item}</Text>
              <Text style={styles.cardDesc}>
                Header height, avatar scale, parallax offset, and title opacity are synchronized on GPU.
              </Text>
            </View>
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    overflow: 'hidden',
  },
  heroContent: {
    alignItems: 'center',
    marginTop: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  heroRole: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 2,
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 40,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBarTitle: {
    position: 'absolute',
    bottom: 20,
    left: 64,
  },
  navTitleText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  scrollContent: {
    paddingTop: HEADER_MAX_HEIGHT + 20,
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#334155',
    borderWidth: 1,
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardDesc: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
  },
});
