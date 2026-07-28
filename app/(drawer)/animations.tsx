import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedIcon = Animated.createAnimatedComponent(MaterialIcons);

export default function Level1AnimationsScreen() {
  // Shared values
  const scale = useSharedValue(1);
  const [liked, setLiked] = useState(false);
  const heartScale = useSharedValue(1);
  const heartActive = useSharedValue(0);

  const haloScale = useSharedValue(1);
  const haloOpacity = useSharedValue(0.6);

  const shimmerOpacity = useSharedValue(0.3);

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => {
    const color = interpolateColor(heartActive.value, [0, 1], ['#94A3B8', '#EF4444']);
    return {
      transform: [{ scale: heartScale.value }],
      color: color,
    };
  });

  const haloAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));


  // Handlers
  const toggleLike = () => {
    const nextState = !liked;
    setLiked(nextState);

    heartActive.value = withSpring(nextState ? 1 : 0);
    heartScale.value = withSequence(
      withSpring(1.4, { damping: 4, stiffness: 200 }),
      withSpring(1.0, { damping: 10, stiffness: 200 })
    );
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 10, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  };

  // Start continuous halo breathing on mount
  useEffect(() => {
    haloScale.value = withRepeat(
      withTiming(2, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    haloOpacity.value = withRepeat(
      withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );

    // Skeleton Shimmer pulse loop
    shimmerOpacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 800, easing: Easing.ease }),
        withTiming(0.2, { duration: 800, easing: Easing.ease })
      ),
      -1
    );
  }, []);

  const skeletionAnimatedStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Level 1: Practice Workspace</Text>
      <Text style={styles.subtitle}>Build your spring button step-by-step!</Text>

      {/* Button 1: Spring Button */}
      <AnimatedPressable
        style={[styles.button, animatedStyle]}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text style={styles.buttonText}>🚀 Press Me (My First Spring!)</Text>
      </AnimatedPressable>

      {/* Button 2: Micro-interaction Like Heart */}
      <Pressable onPress={toggleLike} style={{ marginTop: 40, alignItems: 'center' }}>
        <AnimatedIcon name={liked ? 'favorite' : 'favorite-border'} size={64} style={heartAnimatedStyle} />
        <Text style={styles.heartText}>{liked ? 'Liked! ❤️' : 'Tap to Like'}</Text>
      </Pressable>

      {/* Button 3: Continuous Breathing Avatar Halo */}
      <View style={styles.haloContainer}>
        <Animated.View style={[styles.haloRing, haloAnimatedStyle]} />
        <View style={styles.avatarCore}>
          <MaterialIcons name="person" size={40} color="#FFFFFF" />
        </View>
      </View>

     <View style={styles.skeletonCard}>
  {/* Avatar placeholder circle */}
  <Animated.View style={[styles.skeletonAvatar, skeletionAnimatedStyle]} />

  {/* Text line placeholders */}
  <View style={styles.skeletonLines}>
    <Animated.View style={[styles.skeletonLine, { width: '80%' }, skeletionAnimatedStyle]} />
    <Animated.View style={[styles.skeletonLine, { width: '50%', marginTop: 8 }, skeletionAnimatedStyle]} />
  </View>
</View>


    </View>
    
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // Sleek dark slate background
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
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  heartText: {
    marginTop: 8,
    color: '#94A3B8',
    fontWeight: '600',
    fontSize: 15,
  },
  haloContainer: {
    marginTop: 50,
    alignItems: 'center',
    justifyContent: 'center',
    height: 120,
    width: 120,
  },
  haloRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#3B82F6', // Glowing Blue aura
  },
  avatarCore: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  skeletonCard: {
  marginTop: 40,
  flexDirection: 'row',
  alignItems: 'center',
  padding: 16,
  backgroundColor: '#1E293B', // Dark card container
  borderRadius: 16,
  width: '100%',
},
skeletonAvatar: {
  width: 48,
  height: 48,
  borderRadius: 24,
  backgroundColor: '#334155', // Skeleton gray
},
skeletonLines: {
  flex: 1,
  marginLeft: 14,
},
skeletonLine: {
  height: 12,
  borderRadius: 6,
  backgroundColor: '#334155', // Skeleton gray
},

});
