import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Alert,
  Pressable,
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';
import Icon, { TOPIC_ICONS } from '../components/Icon';
import { fetchTopicsAndProblems, Problem } from '../services/api';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface HomeScreenProps {
  onProblemOpen: (problem: Problem, problems: Problem[], index: number) => void;
  solvedIds: Record<string, boolean>;
}

interface GroupedData {
  topics: Record<string, { name: string; emoji: string }>;
  problems: Problem[];
}

// Greyscale by default, green when solved — no per-topic colors
const NEUTRAL = { stripe: '#D0D5DD', bg: '#F4F6FA' };
const DONE = { stripe: colors.primaryDark, bg: colors.primaryLight };

export default function HomeScreen({ onProblemOpen, solvedIds }: HomeScreenProps) {
  const [data, setData] = useState<GroupedData | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchTopicsAndProblems()
      .then(d => {
        setData(d);
        Animated.timing(fade, {
          toValue: 1,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start();
      })
      .catch(() => Alert.alert('Ошибка', 'Не удалось загрузить данные'));
  }, [fade]);

  const toggleExpand = (tid: number) => {
    LayoutAnimation.configureNext({
      duration: 280,
      create: { type: 'easeInEaseOut', property: 'opacity' },
      update: { type: 'easeInEaseOut' },
      delete: { type: 'easeInEaseOut', property: 'opacity' },
    });
    setExpanded(expanded === tid ? null : tid);
  };

  if (!data) {
    return (
      <View style={s.bg}>
        <View style={s.center}>
          <ActivityIndicator size="large" color={colors.primaryDark} />
          <Text style={{ marginTop: 16, color: colors.textLight, fontSize: 15, fontFamily: FONTS.medium }}>
            Загружаем задачи...
          </Text>
        </View>
      </View>
    );
  }

  const grouped: Record<number, Problem[]> = {};
  data.problems.forEach((p: Problem) => {
    if (!grouped[p.topic]) grouped[p.topic] = [];
    grouped[p.topic].push(p);
  });

  const totalProblems = data.problems.length;
  const solvedCount = Object.keys(solvedIds).filter(id => solvedIds[id]).length;
  const remaining = totalProblems - solvedCount;
  const percent = Math.round((solvedCount / Math.max(totalProblems, 1)) * 100);
  const topicsCount = Object.keys(grouped).length;
  const topicsDone = Object.keys(grouped).filter(tid =>
    grouped[Number(tid)].every(p => solvedIds[p.id])
  ).length;

  Object.keys(grouped).forEach(tid => {
    grouped[Number(tid)].sort((a, b) => a.id.localeCompare(b.id));
  });

  return (
    <Animated.View style={[s.bg, { opacity: fade }]}>
      {/* Header */}
      <View style={[s.topBar, { paddingBottom: 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={s.topTitle}>Задачи</Text>
          <Text style={s.topSubtitle}>Подготовка к ОГЭ по информатике</Text>
        </View>
        <View
          style={{
            width: 56, height: 56, borderRadius: 28,
            backgroundColor: colors.primary,
            alignItems: 'center', justifyContent: 'center',
            shadowColor: '#0B1220', shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1, shadowRadius: 10, elevation: 4,
          }}
        >
          <Text style={{ fontSize: 16, fontFamily: FONTS.medium, color: colors.text }}>{percent}%</Text>
        </View>
      </View>

      <ScrollView style={s.flex} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16, gap: 10 }}
        >
          <StatCard label="Решено" value={String(solvedCount)} sub={`из ${totalProblems}`} accent={colors.primaryLight} />
          <StatCard label="Осталось" value={String(remaining)} sub="задач" />
          <StatCard label="Темы" value={`${topicsDone}/${topicsCount}`} sub="закрыто" />
        </ScrollView>

        <View style={{ paddingHorizontal: 20, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 18, fontFamily: FONTS.medium, color: colors.text, letterSpacing: -0.3 }}>
            Темы ОГЭ
          </Text>
          <Text style={{ fontSize: 13, color: colors.textLight, fontFamily: FONTS.medium }}>
            {topicsCount} тем
          </Text>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          {Object.keys(grouped)
            .map(Number)
            .sort((a, b) => a - b)
            .map(tid => {
              const t = data.topics[String(tid)];
              const probs = grouped[tid];
              const open = expanded === tid;
              const solvedInTopic = probs.filter(p => solvedIds[p.id]).length;
              const allSolved = solvedInTopic === probs.length;
              const col = allSolved ? DONE : NEUTRAL;

              return (
                <View key={tid} style={{ marginBottom: 10 }}>
                  <AnimatedRow onPress={() => toggleExpand(tid)}>
                    <View
                      style={{
                        flexDirection: 'row',
                        backgroundColor: colors.surface,
                        borderRadius: 18,
                        overflow: 'hidden',
                        shadowColor: '#0B1220',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.05,
                        shadowRadius: 8,
                        elevation: 2,
                      }}
                    >
                      <View style={{ width: 5, backgroundColor: col.stripe }} />
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16 }}>
                        <View
                          style={{
                            width: 44, height: 44, borderRadius: 22,
                            backgroundColor: col.bg,
                            alignItems: 'center', justifyContent: 'center',
                            marginRight: 14,
                          }}
                        >
                          <Icon
                            name={TOPIC_ICONS[tid] || 'topic-text'}
                            size={22}
                            color={allSolved ? colors.primaryDark : colors.textSecondary}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 15, fontFamily: FONTS.medium, color: colors.text, marginBottom: 4 }}>
                            Задание №{tid}
                          </Text>
                          <Text style={{ fontSize: 13, color: colors.textLight, marginBottom: 8 }} numberOfLines={1}>
                            {t?.name || ''}
                          </Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <View style={{ flex: 1, height: 6, backgroundColor: colors.surfaceSecondary, borderRadius: 3, overflow: 'hidden' }}>
                              <AnimatedFill
                                pct={(solvedInTopic / Math.max(probs.length, 1)) * 100}
                                color={allSolved ? colors.primaryDark : colors.textLight}
                              />
                            </View>
                            <Text style={{ fontSize: 12, fontFamily: FONTS.medium, color: colors.textSecondary, minWidth: 38, textAlign: 'right' }}>
                              {solvedInTopic}/{probs.length}
                            </Text>
                          </View>
                        </View>
                        <AnimatedChevron open={open} />
                      </View>
                    </View>
                  </AnimatedRow>

                  {open && (
                    <View style={{ marginTop: 8, gap: 6 }}>
                      {probs.map((p, i) => {
                        const solved = solvedIds[p.id];
                        const ic = solved ? DONE : NEUTRAL;
                        return (
                          <AnimatedRow key={p.id} onPress={() => onProblemOpen(p, probs, i)}>
                            <View
                              style={{
                                flexDirection: 'row',
                                backgroundColor: colors.surface,
                                borderRadius: 14,
                                overflow: 'hidden',
                                marginLeft: 16,
                                shadowColor: '#0B1220',
                                shadowOffset: { width: 0, height: 1 },
                                shadowOpacity: 0.04,
                                shadowRadius: 6,
                                elevation: 1,
                              }}
                            >
                              <View style={{ width: 4, backgroundColor: ic.stripe }} />
                              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', padding: 12 }}>
                                <View
                                  style={{
                                    width: 30, height: 30, borderRadius: 15,
                                    backgroundColor: ic.bg,
                                    alignItems: 'center', justifyContent: 'center',
                                    marginRight: 12,
                                  }}
                                >
                                  {solved ? (
                                    <Icon name="check" size={14} color={colors.text} />
                                  ) : (
                                    <Text style={{ fontSize: 13, fontFamily: FONTS.medium, color: colors.text }}>
                                      {i + 1}
                                    </Text>
                                  )}
                                </View>
                                <Text style={{ flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 }} numberOfLines={2}>
                                  {p.statement}
                                </Text>
                                <Icon name="chevron-down" size={14} color={colors.textLight} style={{ marginLeft: 8, transform: [{ rotate: '-90deg' }] }} />
                              </View>
                            </View>
                          </AnimatedRow>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          <View style={s.spacer} />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function AnimatedRow({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 28, bounciness: 4 }).start();
  return (
    <Pressable onPress={onPress} onPressIn={() => press(0.98)} onPressOut={() => press(1)}>
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </Pressable>
  );
}

function AnimatedChevron({ open }: { open: boolean }) {
  const rot = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(rot, {
      toValue: open ? 1 : 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [open, rot]);
  // chevron-down already points down (0deg = closed). Rotate 180° when open.
  const rotate = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  return (
    <Animated.View style={{ marginLeft: 10, transform: [{ rotate }] }}>
      <Icon name="chevron-down" size={16} color={colors.textLight} />
    </Animated.View>
  );
}

function AnimatedFill({ pct, color }: { pct: number; color: string }) {
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(w, {
      toValue: pct,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [pct, w]);
  const width = w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return <Animated.View style={{ width, height: '100%', backgroundColor: color, borderRadius: 3 }} />;
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <View
      style={{
        backgroundColor: accent || colors.surface,
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderRadius: 18,
        minWidth: 130,
        shadowColor: '#0B1220',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <Text style={{ fontSize: 12, color: colors.textSecondary, fontFamily: FONTS.medium, marginBottom: 4 }}>{label}</Text>
      <Text style={{ fontSize: 26, fontFamily: FONTS.medium, color: colors.text, letterSpacing: -0.8 }}>{value}</Text>
      {sub ? <Text style={{ fontSize: 11, color: colors.textLight, fontFamily: FONTS.medium, marginTop: 2 }}>{sub}</Text> : null}
    </View>
  );
}
