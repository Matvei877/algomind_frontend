import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Animated, Easing, Pressable, LayoutAnimation, Platform, UIManager } from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';
import Icon from '../components/Icon';
import Chat from '../components/Chat';
import { checkAnswer, Problem, CheckResult } from '../services/api';

interface ProblemScreenProps {
  problem: Problem;
  problems?: Problem[];
  problemIndex?: number;
  onBack: () => void;
  solvedIds: Record<string, boolean>;
  onSolved: (id: string) => void;
}

const NEUTRAL = { stripe: '#D0D5DD', bg: '#F4F6FA' };
const DONE = { stripe: colors.primaryDark, bg: colors.primaryLight };

export default function ProblemScreen({
  problem, problems, problemIndex = 0, onBack, solvedIds, onSolved,
}: ProblemScreenProps) {
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [idx, setIdx] = useState(problemIndex);
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(20)).current;

  const p = problems ? problems[idx] : problem;
  const isLast = problems ? idx === problems.length - 1 : true;
  const isFirst = idx === 0;
  const col = solvedIds[p.id] ? DONE : NEUTRAL;

  useEffect(() => {
    fade.setValue(0);
    slide.setValue(20);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [idx, fade, slide]);

  const handleCheck = async () => {
    if (!answer.trim()) return;
    setChecking(true);
    try {
      const r = await checkAnswer(p.id, answer.trim());
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setResult(r);
      if (r.is_correct) onSolved(p.id);
    } catch {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setResult({ is_correct: false, correct_answer: p.answer, explanation: p.explanation });
    } finally {
      setChecking(false);
    }
  };

  const reset = () => { setAnswer(''); setResult(null); };
  const goTo = (newIdx: number) => { setIdx(newIdx); reset(); };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 56, paddingHorizontal: 16, paddingBottom: 12,
        backgroundColor: colors.background,
      }}>
        <TouchableOpacity
          onPress={onBack}
          style={{
            width: 40, height: 40, borderRadius: 20,
            backgroundColor: colors.surface,
            alignItems: 'center', justifyContent: 'center',
            shadowColor: '#0B1220', shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
          }}
        >
          <Icon name="chevron-down" size={16} color={colors.text} style={{ transform: [{ rotate: '90deg' }] }} />
        </TouchableOpacity>
        <Text style={{ fontSize: 16, fontFamily: FONTS.medium, color: colors.text, letterSpacing: -0.3 }}>
          Задание №{p.topic}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        <Animated.View style={{ paddingHorizontal: 16, opacity: fade, transform: [{ translateY: slide }] }}>
          {/* Problem nav dots */}
          {problems && problems.length > 1 && (
            <View
              style={{
                backgroundColor: colors.surface,
                padding: 14,
                borderRadius: 18,
                marginBottom: 14,
                shadowColor: '#0B1220',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: FONTS.medium, color: colors.textLight, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                Задачи темы
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {problems.map((prob, i) => {
                  const active = i === idx;
                  const solved = solvedIds[prob.id];
                  return (
                    <TouchableOpacity
                      key={prob.id}
                      onPress={() => goTo(i)}
                      style={{
                        width: 36, height: 36, borderRadius: 18,
                        backgroundColor: active ? colors.dark : solved ? colors.primary : colors.surfaceSecondary,
                        alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {solved && !active ? (
                        <Icon name="check" size={14} color={colors.text} />
                      ) : (
                        <Text style={{
                          fontSize: 13, fontFamily: FONTS.medium,
                          color: active ? colors.white : colors.text,
                        }}>
                          {i + 1}
                        </Text>
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Problem card with colored stripe */}
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: colors.surface,
              borderRadius: 20,
              overflow: 'hidden',
              shadowColor: '#0B1220',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.07,
              shadowRadius: 14,
              elevation: 3,
            }}
          >
            <View style={{ width: 5, backgroundColor: col.stripe }} />
            <View style={{ flex: 1, padding: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View
                  style={{
                    backgroundColor: col.bg,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 12,
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: FONTS.medium, color: colors.text }}>
                    Задание ОГЭ №{p.topic}
                  </Text>
                </View>
                {solvedIds[p.id] && (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 6,
                      backgroundColor: colors.primary,
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 12,
                    }}
                  >
                    <Icon name="check" size={12} color={colors.text} />
                    <Text style={{ fontSize: 12, fontFamily: FONTS.medium, color: colors.text }}>Решено</Text>
                  </View>
                )}
              </View>

              <Text style={{ fontSize: 15, lineHeight: 24, color: colors.text, marginBottom: 4 }}>
                {p.statement}
              </Text>

              <Text style={{ fontSize: 12, fontFamily: FONTS.medium, color: colors.textLight, marginTop: 18, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                Ваш ответ
              </Text>
              <TextInput
                style={[
                  s.input,
                  { marginTop: 0 },
                  result && { borderColor: result.is_correct ? colors.success : colors.danger, borderWidth: 2 },
                ]}
                value={answer}
                onChangeText={setAnswer}
                placeholder="Введите ответ..."
                placeholderTextColor={colors.textLight}
                editable={!result}
              />

              {result && (
                <View
                  style={{
                    marginTop: 14,
                    padding: 14,
                    borderRadius: 14,
                    backgroundColor: result.is_correct ? colors.successLight : colors.dangerLight,
                  }}
                >
                  <Text style={{
                    color: result.is_correct ? colors.success : colors.danger,
                    fontFamily: FONTS.medium,
                    fontSize: 14,
                    textAlign: 'center',
                  }}>
                    {result.is_correct
                      ? '✅ Верно!'
                      : '❌ Неверно. Правильный ответ: ' + result.correct_answer}
                  </Text>
                </View>
              )}

              {result && result.explanation && (
                <View style={{ backgroundColor: colors.surfaceSecondary, padding: 16, borderRadius: 14, borderLeftWidth: 4, borderLeftColor: col.stripe, marginTop: 12 }}>
                  <Text style={{ fontSize: 14, fontFamily: FONTS.medium, color: colors.text, marginBottom: 8 }}>
                    📖 Разбор решения
                  </Text>
                  <Text style={{ fontSize: 14, lineHeight: 22, color: colors.textSecondary }}>
                    {result.explanation}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Action buttons */}
          {!result ? (
            <TouchableOpacity
              style={[s.btn, { marginTop: 18, paddingVertical: 18 }, (!answer.trim() || checking) && { opacity: 0.5 }]}
              onPress={handleCheck}
              disabled={!answer.trim() || checking}
              activeOpacity={0.85}
            >
              {checking ? (
                <ActivityIndicator color={colors.text} />
              ) : (
                <Text style={[s.btnText, { fontSize: 16 }]}>Проверить ответ</Text>
              )}
            </TouchableOpacity>
          ) : (
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              {!isFirst && (
                <TouchableOpacity
                  style={[s.btnOutline, { flex: 1 }]}
                  onPress={() => goTo(idx - 1)}
                  activeOpacity={0.85}
                >
                  <Text style={s.btnOutlineText}>← Пред.</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[s.btnOutline, { flex: 1 }]}
                onPress={reset}
                activeOpacity={0.85}
              >
                <Text style={s.btnOutlineText}>Заново</Text>
              </TouchableOpacity>
              {!isLast && (
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: colors.dark,
                    borderRadius: 16,
                    paddingVertical: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onPress={() => goTo(idx + 1)}
                  activeOpacity={0.85}
                >
                  <Text style={{ color: colors.white, fontSize: 15, fontFamily: FONTS.medium }}>След. →</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {result && !result.is_correct && <Chat problem={p} />}
        </Animated.View>
      </ScrollView>
    </View>
  );
}
