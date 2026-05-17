import React, { useRef, useEffect } from 'react';
import { View, Text, ScrollView, Animated, Easing } from 'react-native';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';
import Icon, { IconName } from '../components/Icon';

interface AccountScreenProps {
  answers?: { readiness?: string; target_score?: string } | null;
  solvedIds: Record<string, boolean>;
  auth: { token: string; username: string; userId: number } | null;
}

export default function AccountScreen({ answers, solvedIds, auth }: AccountScreenProps) {
  const r = answers?.readiness;
  const target = answers?.target_score;
  const solvedCount = Object.keys(solvedIds).filter(id => solvedIds[id]).length;

  const baseGrade = !r ? 0 : r === 'good' ? 4 : r === 'ok' ? 3 : 2;
  const bonus = Math.floor(solvedCount / 10);
  const finalGrade = Math.min(5, baseGrade + bonus);

  const grade = finalGrade > 0 ? String(finalGrade) : '—';
  const gradeColor =
    finalGrade === 5 ? colors.success :
    finalGrade === 4 ? colors.primaryDark :
    finalGrade === 3 ? colors.warning :
    finalGrade > 0 ? colors.danger :
    colors.textLight;
  const hint = !r
    ? 'Пройдите вступительный тест для оценки'
    : finalGrade === 5 ? 'Отличная подготовка! Так держать!'
    : finalGrade === 4 ? 'Хороший уровень, можно улучшить'
    : 'Нужно больше практики';

  const progressPct = Math.round((solvedCount / 30) * 100);
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(16)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 350, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [fade, slide]);

  return (
    <Animated.View style={[s.bg, { opacity: fade, transform: [{ translateY: slide }] }]}>
      {/* Header */}
      <View style={[s.topBar, { paddingBottom: 8 }]}>
        <View style={{ flex: 1 }}>
          <Text style={s.topTitle}>Профиль</Text>
          {auth && <Text style={s.topSubtitle}>{auth.username}</Text>}
        </View>
        {auth && (
          <View
            style={{
              width: 56, height: 56, borderRadius: 28,
              backgroundColor: colors.primary,
              alignItems: 'center', justifyContent: 'center',
              shadowColor: '#0B1220', shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1, shadowRadius: 10, elevation: 4,
            }}
          >
            <Text style={{ fontSize: 22, fontFamily: FONTS.medium, color: colors.text }}>
              {auth.username.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

      <ScrollView style={s.flex} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        {/* Horizontal stat cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16, gap: 10 }}
        >
          <StatCard label="Решено" value={String(solvedCount)} sub="задач" accent={colors.primaryLight} />
          {target ? <StatCard label="Цель" value={target} sub="на ОГЭ" /> : null}
          <StatCard label="Серия" value={String(bonus)} sub="бонус-очков" />
        </ScrollView>

        <View style={{ paddingHorizontal: 16 }}>
          {/* Expected grade — large feature card */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 22,
              padding: 24,
              alignItems: 'center',
              marginBottom: 12,
              shadowColor: '#0B1220',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.07,
              shadowRadius: 14,
              elevation: 3,
            }}
          >
            <Text style={{ fontSize: 13, color: colors.textLight, fontFamily: FONTS.medium, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 }}>
              Ожидаемая оценка
            </Text>
            <View
              style={{
                width: 110, height: 110, borderRadius: 55,
                backgroundColor: finalGrade > 0 ? gradeColor + '22' : colors.surfaceSecondary,
                alignItems: 'center', justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ fontSize: 64, fontFamily: FONTS.medium, color: gradeColor, letterSpacing: -3, lineHeight: 72 }}>{grade}</Text>
            </View>
            <Text style={{ fontSize: 14, color: colors.textSecondary, textAlign: 'center', fontFamily: FONTS.medium, lineHeight: 20 }}>
              {hint}
            </Text>
          </View>

          {/* Progress card */}
          <View
            style={{
              backgroundColor: colors.surface,
              borderRadius: 18,
              padding: 18,
              marginBottom: 12,
              shadowColor: '#0B1220',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 15, fontFamily: FONTS.medium, color: colors.text }}>Прогресс подготовки</Text>
              <Text style={{ fontSize: 14, fontFamily: FONTS.medium, color: colors.text }}>{progressPct}%</Text>
            </View>
            <View style={{ height: 10, backgroundColor: colors.surfaceSecondary, borderRadius: 5, overflow: 'hidden' }}>
              <AnimatedFill
                pct={progressPct}
                color={solvedCount >= 25 ? colors.success : solvedCount >= 15 ? colors.primaryDark : solvedCount > 0 ? colors.warning : colors.border}
              />
            </View>
            <Text style={{ fontSize: 12, color: colors.textLight, marginTop: 8, fontFamily: FONTS.medium }}>
              {solvedCount} из 30 задач решено
            </Text>
          </View>

          {/* Info rows */}
          <Text style={{ fontSize: 14, fontFamily: FONTS.medium, color: colors.textSecondary, marginTop: 8, marginBottom: 10, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.6 }}>
            Информация
          </Text>

          <View
            style={{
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
            {auth && <InfoRow icon="user-rounded" label="Пользователь" value={auth.username} />}
            {target && <InfoRow icon="graduation-cap" label="Целевая оценка" value={target} />}
            <InfoRow icon="chart" label="Бонусные очки" value={String(bonus)} />
            <InfoRow icon="pencil" label="Решено задач" value={`${solvedCount}/30`} last />
          </View>

          <View style={s.spacer} />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function AnimatedFill({ pct, color }: { pct: number; color: string }) {
  const w = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(w, { toValue: pct, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct, w]);
  const width = w.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return <Animated.View style={{ width, height: '100%', backgroundColor: color, borderRadius: 5 }} />;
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

function InfoRow({ icon, label, value, last }: { icon: IconName; label: string; value: string; last?: boolean }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 16,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.borderLight,
      }}
    >
      <View
        style={{
          width: 32, height: 32, borderRadius: 10,
          backgroundColor: colors.surfaceSecondary,
          alignItems: 'center', justifyContent: 'center',
          marginRight: 14,
        }}
      >
        <Icon name={icon} size={16} color={colors.textSecondary} />
      </View>
      <Text style={{ flex: 1, fontSize: 14, color: colors.textSecondary, fontFamily: FONTS.medium }}>{label}</Text>
      <Text style={{ fontSize: 14, color: colors.text, fontFamily: FONTS.medium }}>{value}</Text>
    </View>
  );
}
