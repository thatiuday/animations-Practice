import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';

export default function TinderFlingScreen() {
  // Shared values for translation coordinates
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Shared values to remember position before new gesture starts
  const contextX = useSharedValue(0);
  const contextY = useSharedValue(0);

  // Shared value for active drag state (0 = idle, 1 = dragging)
  const isDragging = useSharedValue(0);

  // -----------------------------------------------------------------
  // 🖐️ Pan Gesture Handler with Tinder Velocity Fling
  // -----------------------------------------------------------------
  const panGesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = withSpring(1);
      contextX.value = translateX.value;
      contextY.value = translateY.value;
    })
    .onUpdate((event) => {
      translateX.value = contextX.value + event.translationX;
      translateY.value = contextY.value + event.translationY;
    })
    .onEnd((event) => {
      isDragging.value = withSpring(0);

      const SWIPE_THRESHOLD = 130;
      const VELOCITY_THRESHOLD = 500;

      if (event.translationX > SWIPE_THRESHOLD || event.velocityX > VELOCITY_THRESHOLD) {
        // 🟢 SWIPE RIGHT (LIKE) -> Fling card far right off-screen!
        translateX.value = withSpring(500, { velocity: event.velocityX });
      } else if (event.translationX < -SWIPE_THRESHOLD || event.velocityX < -VELOCITY_THRESHOLD) {
        // 🔴 SWIPE LEFT (NOPE) -> Fling card far left off-screen!
        translateX.value = withSpring(-500, { velocity: event.velocityX });
      } else {
        // ↩️ SNAP BACK TO CENTER
        translateX.value = withSpring(0, { damping: 14, stiffness: 120 });
        translateY.value = withSpring(0, { damping: 14, stiffness: 120 });
      }
    });

  // -----------------------------------------------------------------
  // 🎨 Dynamic 3D Tilt & Scale Interpolation Style
  // -----------------------------------------------------------------
  const cardAnimatedStyle = useAnimatedStyle(() => {
    const rotateZ = interpolate(
      translateX.value,
      [-200, 200],
      [-15, 15],
      Extrapolation.CLAMP
    );

    const scale = interpolate(isDragging.value, [0, 1], [1, 1.05]);

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotateZ: `${rotateZ}deg` },
        { scale: scale },
      ],
    };
  });

  // -----------------------------------------------------------------
  // 🟢 Green LIKE Badge Opacity (Fades in when swiping right)
  // -----------------------------------------------------------------
  const likeBadgeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [10, 100],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // -----------------------------------------------------------------
  // 🔴 Red NOPE Badge Opacity (Fades in when swiping left)
  // -----------------------------------------------------------------
  const nopeBadgeStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-100, -10],
      [1, 0],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  const resetCard = () => {
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <Text style={styles.title}>Level 2: Tinder Swipe Fling</Text>
      <Text style={styles.subtitle}>Swipe Right (LIKE) or Left (NOPE)!</Text>

      {/* Interactive Tinder Fling Card */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardAnimatedStyle]}>
          {/* 🟢 LIKE Badge */}
          <Animated.View style={[styles.badge, styles.likeBadge, likeBadgeStyle]}>
            <Text style={styles.likeText}>LIKE</Text>
          </Animated.View>

          {/* 🔴 NOPE Badge */}
          <Animated.View style={[styles.badge, styles.nopeBadge, nopeBadgeStyle]}>
            <Text style={styles.nopeText}>NOPE</Text>
          </Animated.View>

          <Text style={styles.cardIcon}>🎴</Text>
          <Text style={styles.cardTitle}>Tinder Swipe Card</Text>
          <Text style={styles.cardDesc}>
            Drag right to reveal LIKE badge, drag left for NOPE badge, or flick fast to fling off-screen!
          </Text>
        </Animated.View>
      </GestureDetector>

      {/* Reset Button */}
      <Pressable style={styles.resetBtn} onPress={resetCard}>
        <Text style={styles.resetText}>🔄 Reset Card</Text>
      </Pressable>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 40,
  },
  card: {
    width: 280,
    height: 360,
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#38BDF8',
    borderWidth: 1.5,
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
  cardIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  badge: {
    position: 'absolute',
    top: 24,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 3,
    zIndex: 10,
  },
  likeBadge: {
    left: 20,
    borderColor: '#22C55E', // Green
    transform: [{ rotate: '-15deg' }],
  },
  likeText: {
    color: '#22C55E',
    fontSize: 20,
    fontWeight: '900',
  },
  nopeBadge: {
    right: 20,
    borderColor: '#EF4444', // Red
    transform: [{ rotate: '15deg' }],
  },
  nopeText: {
    color: '#EF4444',
    fontSize: 20,
    fontWeight: '900',
  },
  resetBtn: {
    marginTop: 36,
    backgroundColor: '#334155',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  resetText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
