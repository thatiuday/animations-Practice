import { StyleSheet, Text } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

export default function Level2GesturesScreen() {
  
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);


  const contextX = useSharedValue(0);
  const contextY = useSharedValue(0);

  const isDragging = useSharedValue(0);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      isDragging.value = withSpring(1);
      contextX.value = translateX.value;
      contextY.value = translateY.value;

    })
  .onUpdate((event)=> {
    translateX.value = contextX.value + event.translationX;
    translateY.value = contextY.value + event.translationY;
  })
  .onEnd(() => {
    isDragging.value = withSpring(0);
    translateX.value = withSpring(0, { damping: 14, stiffness: 120 })
    translateY.value = withSpring(0, {damping:14, stiffness:120})
  })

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

  return (
    <GestureHandlerRootView style={styles.container}>
      <Text style={styles.title}>Level 2: Gesture Physics</Text>
      <Text style={styles.subtitle}>Drag the card around & release!</Text>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.card, cardAnimatedStyle]}>
          <Text style={styles.cardIcon}>🎴</Text>
          <Text style={styles.cardTitle}>3D Pan Card</Text>
          <Text style={styles.cardDesc}>
            Drag anywhere with your finger! Notice how X displacement creates dynamic 3D rotation before snapping back.
          </Text>
        </Animated.View>

      </GestureDetector>



    </GestureHandlerRootView>
  )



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
});
