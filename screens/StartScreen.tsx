import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, Animated, Easing, Pressable } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';

interface StartScreenProps {
  onStart: () => void;
}

const FEATURES = [
  { emoji: '📝', title: 'Все задачи ОГЭ', sub: 'Полная база заданий с разбором' },
  { emoji: '🤖', title: 'ИИ-помощник', sub: 'Подскажет решение в любой момент' },
  { emoji: '📊', title: 'Прогресс', sub: 'Отслеживай свою подготовку' },
];

export default function StartScreen({ onStart }: StartScreenProps) {
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [fade, slide]);
  const press = (to: number) =>
    Animated.spring(btnScale, { toValue: to, useNativeDriver: true, speed: 28, bounciness: 5 }).start();

  return (
    <Animated.View style={[s.bg, { opacity: fade, transform: [{ translateY: slide }] }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 80, paddingBottom: 40 }}>
        {/* Logo + brand */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 48 }}>
          <View
            style={{
              width: 44, height: 44, borderRadius: 22,
              backgroundColor: colors.primary,
              alignItems: 'center', justifyContent: 'center',
              shadowColor: '#0B1220', shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.12, shadowRadius: 10, elevation: 4,
            }}
          >
            <Text style={{ fontSize: 18, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text }}>A</Text>
          </View>
          <Text style={{ fontSize: 20, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text, letterSpacing: -0.3 }}>AlgoMind</Text>
        </View>

        {/* Hero text */}
        <Text style={{ fontSize: 40, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text, letterSpacing: -1, lineHeight: 46 }}>
          Подготовка{'\n'}к <Text style={{ color: colors.primaryDark }}>ОГЭ по{'\n'}информатике</Text>
        </Text>
        <Text style={{ fontSize: 16, color: colors.textSecondary, marginTop: 16, lineHeight: 24, fontFamily: FONTS.medium, fontWeight: '500' }}>
          Решай задачи, получай объяснения от ИИ и отслеживай свой прогресс.
        </Text>

        {/* Stats row */}
        <View style={{ flexDirection: 'row', gap: 28, marginTop: 28, marginBottom: 36 }}>
          <View>
            <Text style={{ fontSize: 28, fontFamily: FONTS.bold, fontWeight: '700', color: colors.primaryDark, letterSpacing: -1 }}>30+</Text>
            <Text style={{ fontSize: 12, color: colors.textLight, fontFamily: FONTS.medium, fontWeight: '600' }}>задач ОГЭ</Text>
          </View>
          <View>
            <Text style={{ fontSize: 28, fontFamily: FONTS.bold, fontWeight: '700', color: colors.primaryDark, letterSpacing: -1 }}>24/7</Text>
            <Text style={{ fontSize: 12, color: colors.textLight, fontFamily: FONTS.medium, fontWeight: '600' }}>ИИ-помощник</Text>
          </View>
        </View>

        {/* Feature cards */}
        <View style={{ gap: 10, marginBottom: 32 }}>
          {FEATURES.map(f => (
            <View
              key={f.title}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.surface,
                borderRadius: 18,
                padding: 16,
                shadowColor: '#0B1220',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View
                style={{
                  width: 44, height: 44, borderRadius: 22,
                  backgroundColor: colors.primaryLight,
                  alignItems: 'center', justifyContent: 'center',
                  marginRight: 14,
                }}
              >
                <Text style={{ fontSize: 22 }}>{f.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text }}>{f.title}</Text>
                <Text style={{ fontSize: 13, color: colors.textLight, marginTop: 2 }}>{f.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={onStart}
          onPressIn={() => press(0.96)}
          onPressOut={() => press(1)}
        >
          <Animated.View style={[s.btn, { paddingVertical: 18, transform: [{ scale: btnScale }] }]}>
            <Text style={[s.btnText, { fontSize: 17 }]}>Начать обучение</Text>
          </Animated.View>
        </Pressable>
        <Text style={{ fontSize: 12, color: colors.textLight, textAlign: 'center', marginTop: 14, fontFamily: FONTS.medium, fontWeight: '500' }}>
          Это займёт около 2 минут
        </Text>
      </ScrollView>
    </Animated.View>
  );
}
