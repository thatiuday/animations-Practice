import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  ScrollView,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withTiming,
  withSpring,
  withRepeat,
  Easing,
  LinearTransition,
  FadeInDown,
  FadeOutUp,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, G } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRAPH_WIDTH = SCREEN_WIDTH - 48;
const GRAPH_HEIGHT = 180;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// --- Sample Datasets for Sparkline ---
const DATASETS = {
  '1D': [20, 60, 45, 90, 75, 120, 110, 160],
  '1W': [40, 30, 85, 60, 140, 100, 130, 150],
  '1M': [100, 80, 120, 90, 70, 110, 140, 175],
};

function generateBezierPath(data: number[], width: number, height: number): string {
  'worklet';
  if (!data || data.length === 0) return '';
  const stepX = width / (data.length - 1);
  const maxY = Math.max(...data, 200);

  let path = `M 0 ${height - (data[0] / maxY) * height}`;

  for (let i = 0; i < data.length - 1; i++) {
    const x0 = i * stepX;
    const y0 = height - (data[i] / maxY) * height;
    const x1 = (i + 1) * stepX;
    const y1 = height - (data[i + 1] / maxY) * height;

    const cp1x = x0 + stepX / 2;
    const cp1y = y0;
    const cp2x = x0 + stepX / 2;
    const cp2y = y1;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`;
  }

  return path;
}

export default function Level4SvgLayoutScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<'wave' | 'ring' | 'chart' | 'layout'>('wave');

  // --- Wave Animation Shared Values ---
  const wavePhase = useSharedValue(0);
  const waveAmplitude = useSharedValue(25);
  const waveFrequency = useSharedValue(2);
  const isPlayingWave = useSharedValue(1);

  useEffect(() => {
    wavePhase.value = withRepeat(
      withTiming(Math.PI * 4, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // Animated Wave Props
  const animatedWaveProps = useAnimatedProps(() => {
    'worklet';
    const width = SCREEN_WIDTH - 48;
    const midY = 80;
    let path = `M 0 ${midY}`;

    for (let x = 0; x <= width; x += 10) {
      const angle = (x / width) * Math.PI * 2 * waveFrequency.value + wavePhase.value;
      const y = midY + Math.sin(angle) * waveAmplitude.value;
      path += ` L ${x} ${y}`;
    }

    path += ` L ${width} 160 L 0 160 Z`;
    return { d: path };
  });

  const animatedWavePropsGlow = useAnimatedProps(() => {
    'worklet';
    const width = SCREEN_WIDTH - 48;
    const midY = 80;
    let path = `M 0 ${midY}`;

    for (let x = 0; x <= width; x += 10) {
      const angle = (x / width) * Math.PI * 2 * waveFrequency.value + wavePhase.value + 0.5;
      const y = midY + Math.cos(angle) * (waveAmplitude.value * 0.7);
      path += ` L ${x} ${y}`;
    }

    return { d: path };
  });

  // --- Radial Ring Props ---
  const ringProgress = useSharedValue(0.65);
  const radius = 65;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  const animatedRingProps = useAnimatedProps(() => {
    'worklet';
    const strokeDashoffset = circumference * (1 - ringProgress.value);
    return { strokeDashoffset };
  });

  const setRingValue = (val: number) => {
    triggerHaptic();
    ringProgress.value = withSpring(val, { damping: 14, stiffness: 120 });
  };

  // --- Sparkline Chart State & Shared Values ---
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1D' | '1W' | '1M'>('1D');
  const chartProgress = useSharedValue(0);
  const touchX = useSharedValue(-1);

  const currentPath = generateBezierPath(DATASETS[selectedTimeframe], GRAPH_WIDTH, GRAPH_HEIGHT - 20);

  const chartPanGesture = Gesture.Pan()
    .onStart((e) => {
      touchX.value = e.x;
      runOnJS(triggerHaptic)();
    })
    .onUpdate((e) => {
      touchX.value = Math.max(0, Math.min(e.x, GRAPH_WIDTH));
    })
    .onEnd(() => {
      touchX.value = -1;
    });

  const cursorStyle = useAnimatedStyle(() => {
    const visible = touchX.value >= 0;
    return {
      opacity: withTiming(visible ? 1 : 0, { duration: 150 }),
      transform: [{ translateX: touchX.value - 8 }],
    };
  });

  // --- Layout Animation Cards Data ---
  const [cards, setCards] = useState([
    { id: '1', title: 'SVG Path Interpolation', category: 'Vector Math', expanded: false, detail: 'Dynamic worklet path string calculations for 60fps continuous mesh rendering.' },
    { id: '2', title: 'Reanimated Layout Transitions', category: 'UI Layout', expanded: false, detail: 'LinearTransition springify engine handles fluid list reordering and expansion.' },
    { id: '3', title: 'Gesture Physics & Haptics', category: 'Interactivity', expanded: false, detail: 'Integrated Pan & Touch gestures synchronized with tactile system haptic feedback.' },
  ]);

  const toggleCardExpand = (id: string) => {
    triggerHaptic();
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, expanded: !c.expanded } : c))
    );
  };

  const addCard = () => {
    triggerHaptic();
    const newId = String(Date.now());
    setCards((prev) => [
      {
        id: newId,
        title: `Custom Component #${prev.length + 1}`,
        category: 'New Modular Feature',
        expanded: false,
        detail: 'Dynamically added element demonstrating seamless layout entering animation.',
      },
      ...prev,
    ]);
  };

  const removeCard = (id: string) => {
    triggerHaptic();
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {/* Navigation Header */}
      <View style={styles.navHeader}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        >
          <MaterialIcons name="menu" size={24} color="#F8FAFC" />
        </Pressable>
        <View style={styles.headerTitleBox}>
          <Text style={styles.navTitle}>Level 4: SVG & Layout</Text>
          <Text style={styles.navSubtitle}>Path Morphing & Reanimated Mesh</Text>
        </View>
        <Pressable style={styles.iconBtn} onPress={triggerHaptic}>
          <MaterialIcons name="code" size={22} color="#38BDF8" />
        </Pressable>
      </View>

      {/* Tab Switcher Bar */}
      <View style={styles.tabBar}>
        {[
          { key: 'wave', label: 'Waveform', icon: 'waves' },
          { key: 'ring', label: 'Radial Ring', icon: 'donut-large' },
          { key: 'chart', label: 'Sparkline', icon: 'show-chart' },
          { key: 'layout', label: 'Layout Cards', icon: 'view-agenda' },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={[styles.tabItem, isActive && styles.activeTabItem]}
              onPress={() => {
                triggerHaptic();
                setActiveTab(tab.key as any);
              }}
            >
              <MaterialIcons
                name={tab.icon as any}
                size={18}
                color={isActive ? '#38BDF8' : '#94A3B8'}
              />
              <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* --- TAB 1: WAVEFORM VISUALIZER --- */}
        {activeTab === 'wave' && (
          <Animated.View entering={FadeInDown.springify()} style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="waves" size={24} color="#38BDF8" />
              <Text style={styles.cardTitle}>Dynamic Waveform Visualizer</Text>
            </View>
            <Text style={styles.cardDesc}>
              Real-time worklet SVG path calculation driving 60 FPS sine wave graph animation.
            </Text>

            <View style={styles.svgWrapper}>
              <Svg width={SCREEN_WIDTH - 48} height={160}>
                <Defs>
                  <LinearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.7" />
                    <Stop offset="100%" stopColor="#0284C7" stopOpacity="0.05" />
                  </LinearGradient>
                </Defs>

                {/* Background Glow Path */}
                <AnimatedPath
                  animatedProps={animatedWavePropsGlow}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.3)"
                  strokeWidth={3}
                />

                {/* Filled Wave Path */}
                <AnimatedPath animatedProps={animatedWaveProps} fill="url(#waveGrad)" stroke="#38BDF8" strokeWidth={2} />
              </Svg>
            </View>

            {/* Wave Controls */}
            <View style={styles.controlsRow}>
              <Pressable
                style={styles.controlBtn}
                onPress={() => {
                  triggerHaptic();
                  waveAmplitude.value = withSpring(waveAmplitude.value === 25 ? 45 : 25);
                }}
              >
                <MaterialIcons name="tune" size={18} color="#FFFFFF" />
                <Text style={styles.controlBtnText}>Toggle Amplitude</Text>
              </Pressable>

              <Pressable
                style={styles.controlBtn}
                onPress={() => {
                  triggerHaptic();
                  waveFrequency.value = withSpring(waveFrequency.value === 2 ? 4 : 2);
                }}
              >
                <MaterialIcons name="speed" size={18} color="#FFFFFF" />
                <Text style={styles.controlBtnText}>Toggle Speed</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {/* --- TAB 2: RADIAL RING --- */}
        {activeTab === 'ring' && (
          <Animated.View entering={FadeInDown.springify()} style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="donut-large" size={24} color="#A855F7" />
              <Text style={styles.cardTitle}>Haptic Radial Meter</Text>
            </View>
            <Text style={styles.cardDesc}>
              Animated `strokeDashoffset` ring meter with spring physics and tactile milestones.
            </Text>

            <View style={styles.ringContainer}>
              <Svg width={180} height={180} viewBox="0 0 180 180">
                <Defs>
                  <LinearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                    <Stop offset="0%" stopColor="#C084FC" />
                    <Stop offset="100%" stopColor="#7E22CE" />
                  </LinearGradient>
                </Defs>

                {/* Track Circle */}
                <Circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="#1E293B"
                  strokeWidth={strokeWidth}
                  fill="none"
                />

                {/* Animated Progress Circle */}
                <AnimatedCircle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="url(#ringGrad)"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${circumference} ${circumference}`}
                  animatedProps={animatedRingProps}
                  strokeLinecap="round"
                  fill="none"
                  rotation="-90"
                  origin="90, 90"
                />
              </Svg>

              <View style={styles.ringCenterOverlay}>
                <Text style={styles.ringPercentText}>65%</Text>
                <Text style={styles.ringLabelText}>Target Metric</Text>
              </View>
            </View>

            <View style={styles.presetRow}>
              {[0.25, 0.5, 0.75, 1.0].map((val) => (
                <Pressable
                  key={val}
                  style={styles.presetChip}
                  onPress={() => setRingValue(val)}
                >
                  <Text style={styles.presetChipText}>{val * 100}%</Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>
        )}

        {/* --- TAB 3: SPARKLINE CHART --- */}
        {activeTab === 'chart' && (
          <Animated.View entering={FadeInDown.springify()} style={styles.card}>
            <View style={styles.cardHeader}>
              <MaterialIcons name="show-chart" size={24} color="#10B981" />
              <Text style={styles.cardTitle}>Dynamic Sparkline Chart</Text>
            </View>
            <Text style={styles.cardDesc}>
              Interactive touch scrub cursor with smooth bezier curve rendering.
            </Text>

            {/* Timeframe Selector */}
            <View style={styles.timeframeRow}>
              {(['1D', '1W', '1M'] as const).map((tf) => (
                <Pressable
                  key={tf}
                  style={[styles.tfChip, selectedTimeframe === tf && styles.activeTfChip]}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedTimeframe(tf);
                  }}
                >
                  <Text style={[styles.tfText, selectedTimeframe === tf && styles.activeTfText]}>
                    {tf}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Chart SVG */}
            <GestureDetector gesture={chartPanGesture}>
              <View style={styles.chartWrapper}>
                <Svg width={GRAPH_WIDTH} height={GRAPH_HEIGHT}>
                  <Defs>
                    <LinearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0%" stopColor="#10B981" stopOpacity="0.5" />
                      <Stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
                    </LinearGradient>
                  </Defs>

                  {/* Bezier Path */}
                  <Path d={currentPath} fill="none" stroke="#10B981" strokeWidth={3} />
                </Svg>

                {/* Touch Scrub Line */}
                <Animated.View style={[styles.scrubLine, cursorStyle]} />
              </View>
            </GestureDetector>
          </Animated.View>
        )}

        {/* --- TAB 4: REANIMATED LAYOUT MESH --- */}
        {activeTab === 'layout' && (
          <Animated.View entering={FadeInDown.springify()} style={styles.layoutSection}>
            <View style={styles.layoutHeaderRow}>
              <Text style={styles.layoutSectionTitle}>Dynamic Cards ({cards.length})</Text>
              <Pressable style={styles.addBtn} onPress={addCard}>
                <MaterialIcons name="add" size={18} color="#FFFFFF" />
                <Text style={styles.addBtnText}>Add Card</Text>
              </Pressable>
            </View>

            {cards.map((card) => (
              <Animated.View
                key={card.id}
                layout={LinearTransition.springify().damping(15).stiffness(120)}
                entering={FadeInDown.springify()}
                exiting={FadeOutUp}
                style={styles.cardItem}
              >
                <Pressable onPress={() => toggleCardExpand(card.id)}>
                  <View style={styles.cardItemTop}>
                    <View style={styles.cardItemHeaderLeft}>
                      <Text style={styles.cardItemCategory}>{card.category}</Text>
                      <Text style={styles.cardItemTitle}>{card.title}</Text>
                    </View>

                    <View style={styles.cardActions}>
                      <MaterialIcons
                        name={card.expanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                        size={22}
                        color="#94A3B8"
                      />
                      <Pressable
                        style={styles.deleteBtn}
                        onPress={() => removeCard(card.id)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <MaterialIcons name="close" size={18} color="#EF4444" />
                      </Pressable>
                    </View>
                  </View>

                  {card.expanded && (
                    <Animated.View
                      entering={FadeInDown.duration(200)}
                      style={styles.cardItemBody}
                    >
                      <Text style={styles.cardItemDetail}>{card.detail}</Text>
                    </Animated.View>
                  )}
                </Pressable>
              </Animated.View>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: {
    alignItems: 'center',
  },
  navTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '700',
  },
  navSubtitle: {
    color: '#38BDF8',
    fontSize: 12,
    marginTop: 2,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 12,
    padding: 4,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  activeTabItem: {
    backgroundColor: '#0F172A',
  },
  tabLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  activeTabLabel: {
    color: '#38BDF8',
    fontWeight: '700',
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  cardDesc: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  controlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#38BDF8',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  controlBtnText: {
    color: '#0F172A',
    fontSize: 13,
    fontWeight: '700',
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
    position: 'relative',
  },
  ringCenterOverlay: {
    position: 'absolute',
    alignItems: 'center',
  },
  ringPercentText: {
    color: '#F8FAFC',
    fontSize: 32,
    fontWeight: '800',
  },
  ringLabelText: {
    color: '#C084FC',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  presetChip: {
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(192, 132, 252, 0.3)',
  },
  presetChipText: {
    color: '#C084FC',
    fontSize: 13,
    fontWeight: '700',
  },
  timeframeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  tfChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#0F172A',
  },
  activeTfChip: {
    backgroundColor: '#10B981',
  },
  tfText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  activeTfText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  chartWrapper: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingVertical: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  scrubLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#F59E0B',
  },
  layoutSection: {
    gap: 12,
  },
  layoutHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  layoutSectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  cardItem: {
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cardItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardItemHeaderLeft: {
    flex: 1,
  },
  cardItemCategory: {
    color: '#38BDF8',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  cardItemTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deleteBtn: {
    padding: 4,
  },
  cardItemBody: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  cardItemDetail: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
});
