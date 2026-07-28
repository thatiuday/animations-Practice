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
  useAnimatedReaction,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
  FadeIn,
  FadeOut,
  LinearTransition,
  SlideInDown,
  SlideOutUp,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, {
  Path,
  Circle,
  Line,
  Polygon,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
  G,
} from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 32;
const CHART_WIDTH = CARD_WIDTH - 40;
const CHART_HEIGHT = 190;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedLine = Animated.createAnimatedComponent(Line);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);

const DIGIT_HEIGHT = 56;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// --- UI-Thread Glitch-Free Odometer Reel Digit ---
function OdometerDigit({ digit }: { digit: number }) {
  const animatedY = useSharedValue(0);

  useEffect(() => {
    animatedY.value = withTiming(-digit * DIGIT_HEIGHT, {
      duration: 650,
      easing: Easing.out(Easing.cubic),
    });
  }, [digit]);

  const reelStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: animatedY.value }],
    };
  });

  return (
    <View style={styles.odometerSlot}>
      <Animated.View style={[styles.odometerColumn, reelStyle]}>
        {DIGITS.map((num) => (
          <Text key={num} style={styles.scoreMainText}>
            {num}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
}

function AnimatedScoreCounter({ targetScore }: { targetScore: number }) {
  const animatedScore = useSharedValue(300);
  const [displayScore, setDisplayScore] = useState(300);

  useEffect(() => {
    animatedScore.value = 300;
    animatedScore.value = withTiming(targetScore, {
      duration: 3500,
      easing: Easing.out(Easing.cubic),
    });
  }, [targetScore]);

  useAnimatedReaction(
    () => Math.round(animatedScore.value),
    (current, prev) => {
      if (current !== prev) {
        runOnJS(setDisplayScore)(current);
      }
    }
  );

  const scoreStr = String(displayScore).padStart(3, '0');
  const d1 = parseInt(scoreStr[0], 10) || 0;
  const d2 = parseInt(scoreStr[1], 10) || 0;
  const d3 = parseInt(scoreStr[2], 10) || 0;

  return (
    <View style={styles.scoreCounterRow}>
      <OdometerDigit digit={d1} />
      <OdometerDigit digit={d2} />
      <OdometerDigit digit={d3} />
    </View>
  );
}

export interface CibilItem {
  month: string;
  score: number;
}

export const PRESET_ARRAYS: Record<string, CibilItem[]> = {
  'Experian Real': [
    { month: 'JAN', score: 737 },
    { month: 'FEB', score: 737 },
    { month: 'MAR', score: 728 },
    { month: 'MAY', score: 719 },
    { month: 'JUN', score: 719 },
    { month: 'JUL', score: 728 },
  ],
  'High Growth': [
    { month: 'JAN', score: 620 },
    { month: 'FEB', score: 655 },
    { month: 'MAR', score: 710 },
    { month: 'MAY', score: 760 },
    { month: 'JUN', score: 795 },
    { month: 'JUL', score: 825 },
  ],
  'Recovery': [
    { month: 'JAN', score: 780 },
    { month: 'FEB', score: 720 },
    { month: 'MAR', score: 690 },
    { month: 'MAY', score: 735 },
    { month: 'JUN', score: 770 },
    { month: 'JUL', score: 810 },
  ],
};

const MIN_SCORE = 300;
const MAX_SCORE = 900;

export function getRatingLabel(score: number): { label: string; color: string; badgeBg: string } {
  if (score >= 760) return { label: 'Excellent', color: '#34D399', badgeBg: 'rgba(52, 211, 153, 0.2)' };
  if (score >= 720) return { label: 'Good', color: '#10B981', badgeBg: 'rgba(16, 185, 129, 0.2)' };
  if (score >= 680) return { label: 'Fair', color: '#F59E0B', badgeBg: 'rgba(245, 158, 11, 0.2)' };
  return { label: 'Needs Work', color: '#EF4444', badgeBg: 'rgba(239, 68, 68, 0.2)' };
}

const PADDING_X = 20;

export function getX(index: number, totalItems: number): number {
  'worklet';
  if (totalItems <= 1) return PADDING_X;
  const usableWidth = CHART_WIDTH - PADDING_X * 2;
  return PADDING_X + (index / (totalItems - 1)) * usableWidth;
}

export function getY(score: number): number {
  'worklet';
  const ratio = (score - 650) / (850 - 650); // Scale focused around 650 - 850
  const clampedRatio = Math.max(0, Math.min(ratio, 1));
  return CHART_HEIGHT - clampedRatio * (CHART_HEIGHT - 60) - 25;
}

export function generateBezierPath(data: CibilItem[]): string {
  'worklet';
  if (!data || data.length === 0) return '';
  let path = `M ${getX(0, data.length)} ${getY(data[0].score)}`;

  for (let i = 0; i < data.length - 1; i++) {
    const x0 = getX(i, data.length);
    const y0 = getY(data[i].score);
    const x1 = getX(i + 1, data.length);
    const y1 = getY(data[i + 1].score);

    const cp1x = x0 + (x1 - x0) / 2;
    const cp1y = y0;
    const cp2x = x0 + (x1 - x0) / 2;
    const cp2y = y1;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x1} ${y1}`;
  }

  return path;
}

export default function CibilScoreScreen() {
  const navigation = useNavigation();

  // Page index: 0 = Radial Gauge Meter, 1 = Sequenced Line Graph
  const [currentPage, setCurrentPage] = useState<0 | 1>(0);

  // Dynamic Array State
  const [scoreHistory, setScoreHistory] = useState<CibilItem[]>(PRESET_ARRAYS['Experian Real']);
  const [activeArrayKey, setActiveArrayKey] = useState('Experian Real');

  // Animation Shared Values
  const gaugeProgress = useSharedValue(0);
  const gridOpacity = useSharedValue(0);
  const lineProgress = useSharedValue(1);
  const dotsScale = useSharedValue(0);
  const fillOpacity = useSharedValue(0);

  // Active Month & Touch Scrubber
  const touchX = useSharedValue(-1);
  const activePointIndex = useSharedValue(scoreHistory.length - 1);
  const [selectedMonth, setSelectedMonth] = useState<CibilItem>(scoreHistory[scoreHistory.length - 1]);

  const latestScore = scoreHistory[scoreHistory.length - 1]?.score || 728;
  const ratingInfo = getRatingLabel(latestScore);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // Start Animation for Page 0 & Page 1
  const startGraphAnimation = () => {
    gridOpacity.value = 0;
    lineProgress.value = 1;
    dotsScale.value = 0;
    fillOpacity.value = 0;

    // 1. Grid Fades In AND Data Points pop in FIRST (0 - 450ms)
    gridOpacity.value = withTiming(1, { duration: 300 });
    dotsScale.value = withDelay(150, withTiming(1, { duration: 350, easing: Easing.out(Easing.quad) }));

    // 2. Line Graph Curve Draws THROUGH points SECOND (500ms - 1700ms)
    lineProgress.value = withDelay(
      500,
      withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.cubic) }, (finished) => {
        if (finished) {
          runOnJS(triggerHaptic)();
        }
      })
    );

    // 3. Fill Fades In as curve finishes
    fillOpacity.value = withDelay(1200, withTiming(1, { duration: 400 }));
  };

  const startGaugeAnimation = () => {
    gaugeProgress.value = 0;
    const targetRatio = (latestScore - MIN_SCORE) / (MAX_SCORE - MIN_SCORE);
    gaugeProgress.value = withTiming(targetRatio, {
      duration: 3500,
      easing: Easing.out(Easing.cubic),
    });
  };

  useEffect(() => {
    activePointIndex.value = scoreHistory.length - 1;
    setSelectedMonth(scoreHistory[scoreHistory.length - 1]);

    // Start Gauge animation first
    setCurrentPage(0);
    startGaugeAnimation();

    // Auto-transition to Graph after 4.8 seconds
    const timer = setTimeout(() => {
      setCurrentPage(1);
      startGraphAnimation();
    }, 4800);

    return () => clearTimeout(timer);
  }, [scoreHistory]);

  useEffect(() => {
    if (currentPage === 1) {
      startGraphAnimation();
    } else {
      startGaugeAnimation();
    }
  }, [currentPage]);

  // Gauge Arc Math
  const GAUGE_RADIUS = 75;
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;
  const ARC_LENGTH = GAUGE_CIRCUMFERENCE * 0.7; // 250 degree arc

  const animatedGaugeProps = useAnimatedProps(() => {
    'worklet';
    const strokeDashoffset = ARC_LENGTH * (1 - gaugeProgress.value);
    return {
      strokeDashoffset,
    };
  });

  const currentPathD = generateBezierPath(scoreHistory);

  const animatedLineProps = useAnimatedProps(() => {
    'worklet';
    return {
      strokeDashoffset: lineProgress.value * 1000,
    };
  });

  const animatedDotProps = useAnimatedProps(() => {
    'worklet';
    return {
      opacity: dotsScale.value,
    };
  });

  const animatedFillProps = useAnimatedProps(() => {
    'worklet';
    const areaPath = `${currentPathD} L ${CHART_WIDTH} ${CHART_HEIGHT} L 0 ${CHART_HEIGHT} Z`;
    return {
      d: areaPath,
      opacity: fillOpacity.value * 0.35,
    };
  });

  // Pan Gesture Scrubber
  const updateScrubIndex = (xPos: number) => {
    'worklet';
    const usableWidth = CHART_WIDTH - PADDING_X * 2;
    const clampedX = Math.max(PADDING_X, Math.min(xPos, CHART_WIDTH - PADDING_X));
    const step = usableWidth / (scoreHistory.length - 1);
    const index = Math.round((clampedX - PADDING_X) / step);

    if (index !== activePointIndex.value && index >= 0 && index < scoreHistory.length) {
      activePointIndex.value = index;
      runOnJS(setSelectedMonth)(scoreHistory[index]);
      runOnJS(triggerHaptic)();
    }
  };

  const scrubGesture = Gesture.Pan()
    .onStart((e) => {
      touchX.value = e.x;
      updateScrubIndex(e.x);
    })
    .onUpdate((e) => {
      touchX.value = e.x;
      updateScrubIndex(e.x);
    })
    .onEnd(() => {
      touchX.value = -1;
    });

  const scrubberStyle = useAnimatedStyle(() => {
    const isScrubbing = touchX.value >= 0;
    const currentX = getX(activePointIndex.value, scoreHistory.length);
    return {
      opacity: withTiming(isScrubbing ? 1 : 0, { duration: 150 }),
      transform: [{ translateX: currentX }],
    };
  });

  const handleSelectArray = (key: string) => {
    triggerHaptic();
    setActiveArrayKey(key);
    setScoreHistory(PRESET_ARRAYS[key]);
  };

  const handleRandomize = () => {
    triggerHaptic();
    setActiveArrayKey('Random');
    const months = ['JAN', 'FEB', 'MAR', 'MAY', 'JUN', 'JUL'];
    const newArr = months.map((m) => ({
      month: m,
      score: Math.floor(Math.random() * (830 - 640 + 1)) + 640,
    }));
    setScoreHistory(newArr);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A181C" />

      {/* Navigation Header */}
      <View style={styles.navHeader}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        >
          <MaterialIcons name="menu" size={24} color="#F8FAFC" />
        </Pressable>

        <View style={styles.headerTitleBox}>
          <Text style={styles.navTitle}>Your Credit Health</Text>
        </View>

        <View style={styles.experianLogoBox}>
          <Text style={styles.poweredBy}>Powered by</Text>
          <Text style={styles.experianText}>experian.</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* --- Dynamic Array Switcher Bar --- */}
        <View style={styles.presetBar}>
          {Object.keys(PRESET_ARRAYS).map((key) => {
            const isSelected = activeArrayKey === key;
            return (
              <Pressable
                key={key}
                style={[styles.presetChip, isSelected && styles.activePresetChip]}
                onPress={() => handleSelectArray(key)}
              >
                <Text style={[styles.presetChipText, isSelected && styles.activePresetChipText]}>
                  {key}
                </Text>
              </Pressable>
            );
          })}
          <Pressable style={styles.randomChip} onPress={handleRandomize}>
            <MaterialIcons name="casino" size={14} color="#F59E0B" />
            <Text style={styles.randomChipText}>Random</Text>
          </Pressable>
        </View>

        {/* --- MAIN CAROUSEL CARD (Page 1: Radial Gauge | Page 2: Line Graph) --- */}
        <Animated.View layout={LinearTransition.springify().damping(15)} style={styles.mainCard}>
          {currentPage === 0 ? (
            /* PAGE 1: RADIAL SPEEDOMETER ARC GAUGE */
            <Animated.View key="gaugePage" entering={FadeIn.duration(350)} exiting={FadeOut.duration(250)} style={styles.gaugePageContainer}>
              <View style={styles.svgGaugeWrapper}>
                <Svg width={200} height={200} viewBox="0 0 200 200">
                  <Defs>
                    <LinearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
                      <Stop offset="0%" stopColor="#F59E0B" />
                      <Stop offset="50%" stopColor="#10B981" />
                      <Stop offset="100%" stopColor="#34D399" />
                    </LinearGradient>
                  </Defs>

                  {/* Outer Dashed Track */}
                  <Circle
                    cx="100"
                    cy="100"
                    r={GAUGE_RADIUS}
                    stroke="rgba(255, 255, 255, 0.12)"
                    strokeWidth={14}
                    strokeDasharray={`${ARC_LENGTH} ${GAUGE_CIRCUMFERENCE}`}
                    strokeLinecap="round"
                    fill="none"
                    rotation="135"
                    origin="100, 100"
                  />

                  {/* Active Animated Gauge Arc */}
                  <AnimatedCircle
                    cx="100"
                    cy="100"
                    r={GAUGE_RADIUS}
                    stroke="url(#gaugeGrad)"
                    strokeWidth={14}
                    strokeDasharray={`${ARC_LENGTH} ${GAUGE_CIRCUMFERENCE}`}
                    animatedProps={animatedGaugeProps}
                    strokeLinecap="round"
                    fill="none"
                    rotation="135"
                    origin="100, 100"
                  />

                  {/* Ticks inside arc */}
                  {Array.from({ length: 25 }).map((_, i) => {
                    const angle = 135 + (i / 24) * 250;
                    const rad = (angle * Math.PI) / 180;
                    const x1 = 100 + 58 * Math.cos(rad);
                    const y1 = 100 + 58 * Math.sin(rad);
                    const x2 = 100 + 64 * Math.cos(rad);
                    const y2 = 100 + 64 * Math.sin(rad);
                    return (
                      <Line
                        key={i}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="rgba(255, 255, 255, 0.25)"
                        strokeWidth={1.5}
                      />
                    );
                  })}

                  {/* Rotating White Needle Arrow Pointer */}
                  {(() => {
                    const targetRatio = (latestScore - MIN_SCORE) / (MAX_SCORE - MIN_SCORE);
                    const angle = 135 + targetRatio * 250;
                    const rad = (angle * Math.PI) / 180;
                    const nx = 100 + 60 * Math.cos(rad);
                    const ny = 100 + 60 * Math.sin(rad);
                    return (
                      <Polygon
                        points={`${nx},${ny - 5} ${nx - 4},${ny + 4} ${nx + 4},${ny + 4}`}
                        fill="#FFFFFF"
                      />
                    );
                  })()}
                </Svg>

                {/* Inner Score Display & Badge */}
                <View style={styles.gaugeCenterBox}>
                  <AnimatedScoreCounter targetScore={latestScore} />
                  <View style={[styles.ratingBadge, { backgroundColor: ratingInfo.badgeBg }]}>
                    <Text style={[styles.ratingBadgeText, { color: ratingInfo.color }]}>
                      {ratingInfo.label} ⓘ
                    </Text>
                  </View>
                </View>
              </View>

              {/* Min & Max Labels */}
              <View style={styles.gaugeRangeRow}>
                <Text style={styles.rangeText}>300</Text>
                <Text style={styles.rangeText}>900</Text>
              </View>
            </Animated.View>
          ) : (
            /* PAGE 2: SEQUENCED GRID & GRADIENT BEZIER LINE GRAPH */
            <Animated.View key="graphPage" entering={FadeIn.duration(350)} exiting={FadeOut.duration(250)} style={styles.graphPageContainer}>
              <GestureDetector gesture={scrubGesture}>
                <View style={styles.svgGraphWrapper}>
                  <Svg width={CHART_WIDTH} height={CHART_HEIGHT}>
                    <Defs>
                      <LinearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0%" stopColor="#34D399" stopOpacity="0.5" />
                        <Stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
                      </LinearGradient>
                      <LinearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                        <Stop offset="0%" stopColor="#F59E0B" />
                        <Stop offset="50%" stopColor="#34D399" />
                        <Stop offset="100%" stopColor="#10B981" />
                      </LinearGradient>
                    </Defs>

                    {/* Step 1: Dark Mesh Grid Lines */}
                    {[0, 1, 2, 3, 4, 5].map((idx) => {
                      const y = 30 + idx * 26;
                      return (
                        <Line
                          key={idx}
                          x1={0}
                          y1={y}
                          x2={CHART_WIDTH}
                          y2={y}
                          stroke="rgba(255, 255, 255, 0.05)"
                          strokeWidth={1}
                        />
                      );
                    })}

                    {/* Vertical Month Column Lines */}
                    {scoreHistory.map((_, idx) => {
                      const x = getX(idx, scoreHistory.length);
                      return (
                        <Line
                          key={idx}
                          x1={x}
                          y1={10}
                          x2={x}
                          y2={CHART_HEIGHT - 30}
                          stroke="rgba(255, 255, 255, 0.05)"
                          strokeWidth={1}
                        />
                      );
                    })}

                    {/* Gradient Area Fill */}
                    <AnimatedPath animatedProps={animatedFillProps} fill="url(#chartGrad)" />

                    {/* Step 2: Animated Bezier Line Curve */}
                    <AnimatedPath
                      d={currentPathD}
                      fill="none"
                      stroke="url(#lineGrad)"
                      strokeWidth={4}
                      strokeLinecap="round"
                      strokeDasharray="1000"
                      animatedProps={animatedLineProps}
                    />

                    {/* Active Point Vertical Dashed Cursor Line */}
                    {(() => {
                      const activeIndex = scoreHistory.findIndex(
                        (item) => item.month === selectedMonth.month
                      );
                      if (activeIndex >= 0) {
                        const cx = getX(activeIndex, scoreHistory.length);
                        return (
                          <Line
                            x1={cx}
                            y1={10}
                            x2={cx}
                            y2={CHART_HEIGHT - 35}
                            stroke="#FFFFFF"
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                        );
                      }
                      return null;
                    })()}

                    {/* Step 3: Perfectly Aligned SVG Data Points & Floating Score Numbers */}
                    <AnimatedG animatedProps={animatedDotProps}>
                      {scoreHistory.map((item, idx) => {
                        const cx = getX(idx, scoreHistory.length);
                        const cy = getY(item.score);
                        const isSelected = selectedMonth.month === item.month;
                        return (
                          <G key={idx}>
                            {/* Score Text floating directly above point */}
                            <SvgText
                              x={cx}
                              y={cy - 12}
                              fill={isSelected ? '#F8FAFC' : '#94A3B8'}
                              fontSize={11}
                              fontWeight={isSelected ? '800' : '600'}
                              textAnchor="middle"
                            >
                              {item.score}
                            </SvgText>

                            {/* Circle Dot centered at exact (cx, cy) */}
                            <Circle
                              cx={cx}
                              cy={cy}
                              r={isSelected ? 6 : 4}
                              fill={isSelected ? '#34D399' : '#10B981'}
                              stroke={isSelected ? '#FFFFFF' : 'none'}
                              strokeWidth={isSelected ? 2 : 0}
                            />
                          </G>
                        );
                      })}
                    </AnimatedG>
                  </Svg>

                  {/* Scrubber Touch Bar Indicator */}
                  <Animated.View style={[styles.scrubLine, scrubberStyle]} pointerEvents="none" />
                </View>
              </GestureDetector>

              {/* Month X-Axis Labels */}
              <View style={styles.xAxisRow}>
                {scoreHistory.map((item, idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.xAxisLabel,
                      selectedMonth.month === item.month && styles.activeXAxisLabel,
                    ]}
                  >
                    {item.month}
                  </Text>
                ))}
              </View>
            </Animated.View>
          )}

          {/* --- Carousel Pagination Dots (••) --- */}
          <View style={styles.paginationRow}>
            <Pressable
              style={[styles.pageDot, currentPage === 0 && styles.activePageDot]}
              onPress={() => {
                triggerHaptic();
                setCurrentPage(0);
              }}
            />
            <Pressable
              style={[styles.pageDot, currentPage === 1 && styles.activePageDot]}
              onPress={() => {
                triggerHaptic();
                setCurrentPage(1);
              }}
            />
          </View>
        </Animated.View>

        {/* --- Delta Banner Pill --- */}
        <View style={styles.deltaBanner}>
          <View style={styles.deltaPill}>
            <MaterialIcons name="arrow-upward" size={14} color="#0A181C" />
            <Text style={styles.deltaPillText}>9 pts</Text>
          </View>
          <Text style={styles.deltaSubText}>since last month</Text>
          <MaterialIcons name="speed" size={20} color="#10B981" style={styles.deltaRightIcon} />
        </View>
        <Text style={styles.nextReportText}>Next report available in 9 days</Text>

        {/* --- Wisor Insight Banner --- */}
        <View style={styles.wisorCard}>
          <View style={styles.wisorHeader}>
            <MaterialIcons name="auto-awesome" size={16} color="#34D399" />
            <Text style={styles.wisorTitle}>Wisor Insight</Text>
          </View>

          <View style={styles.wisorBody}>
            <Text style={styles.wisorText}>
              Alert! Your utilisation is 41.74%! This is dangerous territory for your credit score, but we have your back
            </Text>
            <Pressable style={styles.wisorBtn} onPress={triggerHaptic}>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {/* --- Your Credit Overview Section --- */}
        <Text style={styles.sectionHeader}>Your credit overview</Text>

        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewIconBox}>
              <MaterialIcons name="event-available" size={22} color="#34D399" />
            </View>
            <View style={styles.overviewMain}>
              <View style={styles.overviewTopLine}>
                <Text style={styles.factorTitle}>Payment history</Text>
                <View style={styles.factorValRight}>
                  <Text style={styles.factorRatio}>67/67</Text>
                  <MaterialIcons name="chevron-right" size={20} color="#94A3B8" />
                </View>
              </View>
              <Text style={styles.factorTagLine}>High-impact factor</Text>
              <Text style={styles.factorRatingText}>Excellent</Text>
            </View>
          </View>

          <View style={styles.overviewDivider} />

          <View style={styles.overviewSubRow}>
            <MaterialIcons name="check-circle" size={16} color="#34D399" />
            <Text style={styles.overviewSubText}>You have an excellent payment history</Text>
          </View>
        </View>

        <View style={styles.overviewCard}>
          <View style={styles.overviewRow}>
            <View style={styles.overviewIconBox}>
              <MaterialIcons name="credit-card" size={22} color="#F59E0B" />
            </View>
            <View style={styles.overviewMain}>
              <View style={styles.overviewTopLine}>
                <Text style={styles.factorTitle}>Credit usage</Text>
                <View style={styles.factorValRight}>
                  <Text style={styles.factorRatio}>39.42%</Text>
                  <MaterialIcons name="chevron-right" size={20} color="#94A3B8" />
                </View>
              </View>
              <Text style={styles.factorTagLine}>High-impact factor</Text>
              <Text style={[styles.factorRatingText, { color: '#F59E0B' }]}>Fair</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0A181C',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#12252B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: {
    flex: 1,
    marginLeft: 12,
  },
  navTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '800',
  },
  experianLogoBox: {
    alignItems: 'flex-end',
  },
  poweredBy: {
    color: '#64748B',
    fontSize: 10,
  },
  experianText: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  presetBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 12,
  },
  presetChip: {
    backgroundColor: '#12252B',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  activePresetChip: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  presetChipText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
  },
  activePresetChipText: {
    color: '#0A181C',
    fontWeight: '800',
  },
  randomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#12252B',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F59E0B',
    gap: 4,
  },
  randomChipText: {
    color: '#F59E0B',
    fontSize: 12,
    fontWeight: '700',
  },
  mainCard: {
    backgroundColor: '#12252B',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  gaugePageContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  svgGaugeWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeCenterBox: {
    position: 'absolute',
    alignItems: 'center',
  },
  scoreCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: DIGIT_HEIGHT,
  },
  odometerSlot: {
    height: DIGIT_HEIGHT,
    width: 28,
    overflow: 'hidden',
    alignItems: 'center',
  },
  odometerColumn: {
    alignItems: 'center',
  },
  scoreMainText: {
    color: '#F8FAFC',
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: DIGIT_HEIGHT,
    height: DIGIT_HEIGHT,
    textAlign: 'center',
  },
  gaugeScoreText: {
    color: '#F8FAFC',
    fontSize: 48,
    fontWeight: '800',
  },
  ratingBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  ratingBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  gaugeRangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 170,
    marginTop: -20,
  },
  rangeText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  graphPageContainer: {
    paddingVertical: 6,
  },
  svgGraphWrapper: {
    height: CHART_HEIGHT,
    position: 'relative',
  },
  dotsLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  dotWrapper: {
    position: 'absolute',
    alignItems: 'center',
    width: 36,
  },
  dotLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 4,
  },
  activeDotLabel: {
    color: '#F8FAFC',
    fontWeight: '800',
  },
  dotCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  activeDotCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34D399',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  scrubLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#F59E0B',
  },
  xAxisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: PADDING_X - 6,
    marginTop: 10,
  },
  xAxisLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '700',
  },
  activeXAxisLabel: {
    color: '#34D399',
    fontWeight: '800',
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  pageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  activePageDot: {
    width: 16,
    backgroundColor: '#34D399',
  },
  deltaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#12252B',
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
    gap: 8,
  },
  deltaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#34D399',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    gap: 2,
  },
  deltaPillText: {
    color: '#0A181C',
    fontSize: 13,
    fontWeight: '800',
  },
  deltaSubText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
  },
  deltaRightIcon: {
    marginLeft: 'auto',
  },
  nextReportText: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  wisorCard: {
    backgroundColor: '#10B981',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
  },
  wisorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 24, 28, 0.4)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 12,
  },
  wisorTitle: {
    color: '#34D399',
    fontSize: 12,
    fontWeight: '700',
  },
  wisorBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  wisorText: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  wisorBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 14,
  },
  overviewCard: {
    backgroundColor: '#12252B',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  overviewIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#0A181C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewMain: {
    flex: 1,
  },
  overviewTopLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  factorTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  factorValRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  factorRatio: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '800',
  },
  factorTagLine: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 2,
  },
  factorRatingText: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  overviewDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 12,
  },
  overviewSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  overviewSubText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '600',
  },
});
