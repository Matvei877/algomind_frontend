import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';
import Page from '../components/Page';
import ProgressBar from '../components/ProgressBar';
import Chat from '../components/Chat';
import { fetchTestProblems, checkAnswer, Problem, CheckResult } from '../services/api';

interface TestScreenProps {
  onDone: (answers: { readiness: string; target_score: string }) => void;
}

const FIRST_STEPS = [
  {
    title: 'Как думаешь, насколько ты готов к ОГЭ по информатике?',
    opts: ['bad', 'ok', 'good'] as const,
    labels: ['😟 Очень плохо', '😐 Нормально', '😊 Хорошо'],
  },
  {
    title: 'К какой оценке на ОГЭ ты стремишься?',
    opts: ['3', '4', '5'] as const,
    labels: ['3 — сдать минимально', '4 — уверенные знания', '5 — максимальный результат'],
  },
];

export default function TestScreen({ onDone }: TestScreenProps) {
  const [step, setStep] = useState(0);
  const [q1, setQ1] = useState<string | null>(null);
  const [q2, setQ2] = useState<string | null>(null);
  const [problems, setProblems] = useState<Pick<Problem, 'id' | 'topic' | 'statement'>[] | null>(null);
  const [pIdx, setPIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!problems && !checking) {
      fetchTestProblems(3)
        .then(setProblems)
        .catch(() => Alert.alert('Ошибка', 'Не удалось загрузить задачи'));
    }
  }, [problems, checking]);

  // Этапы 1-2: опрос
  if (step < 2) {
    const q = FIRST_STEPS[step];
    const val = step === 0 ? q1 : q2;
    const set = step === 0 ? setQ1 : setQ2;

    return (
      <Page>
        <ProgressBar current={step + 1} total={5} />
        <Text style={s.qTitle}>{q.title}</Text>
        {q.opts.map((v: string, i: number) => (
          <TouchableOpacity
            key={v}
            style={[s.opt, val === v && s.optSel]}
            onPress={() => set(v)}
          >
            <View style={[s.radio, val === v && s.radioOn]}>
              {val === v && <View style={s.radioDot} />}
            </View>
            <Text style={[s.optLabel, val === v && s.optLabelSel]}>
              {q.labels[i]}
            </Text>
          </TouchableOpacity>
        ))}
        <View style={s.btnRow}>
          {step > 0 && (
            <TouchableOpacity
              style={s.btnOutline}
              onPress={() => setStep(step - 1)}
            >
              <Text style={s.btnOutlineText}>Назад</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[
              s.btn,
              step > 0 && s.btnFlex,
              !val && { opacity: 0.5 },
            ]}
            onPress={() => val && setStep(step + 1)}
            disabled={!val}
          >
            <Text style={s.btnText}>{step === 0 ? 'Далее' : 'К задачам'}</Text>
          </TouchableOpacity>
        </View>
      </Page>
    );
  }

  // Загрузка задач
  if (!problems) {
    return (
      <Page>
        <View style={[s.center, { paddingTop: 60 }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={{
              marginTop: 16,
              color: colors.textLight,
              fontSize: 15,
              fontFamily: FONTS.medium, fontWeight: '500',
            }}
          >
            Загружаем задачи...
          </Text>
        </View>
      </Page>
    );
  }

  const p = problems[pIdx];
  const isLast = pIdx === problems.length - 1;

  const handleCheck = async () => {
    if (!answer.trim()) return;
    setChecking(true);
    try {
      const data = await checkAnswer(p.id, answer.trim());
      setResult(data);
    } catch {
      setResult({ is_correct: false, correct_answer: '?', explanation: '' });
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    setAnswer('');
    setResult(null);
    if (pIdx < problems.length - 1) {
      setPIdx(pIdx + 1);
      setStep(step + 1);
    } else {
      onDone({ readiness: q1 ?? 'ok', target_score: q2 ?? '4' });
    }
  };

  return (
    <Page>
      <ProgressBar current={step + 1} total={5} />
      <Text style={s.qTitle}>
        Задача {pIdx + 1} из {problems.length}
      </Text>
      <View style={s.card}>
        <Text style={s.label}>Задание ОГЭ №{p.topic}</Text>
        <Text style={s.statement}>{p.statement}</Text>
        <TextInput
          style={[
            s.input,
            result && {
              borderColor: result.is_correct ? colors.success : colors.danger,
              borderWidth: 2,
            },
          ]}
          value={answer}
          onChangeText={setAnswer}
          placeholder="Ваш ответ..."
          placeholderTextColor={colors.textLight}
          editable={!result}
        />
        {result && (
          <View
            style={[
              s.badge,
              {
                backgroundColor: result.is_correct
                  ? colors.successLight
                  : colors.dangerLight,
              },
            ]}
          >
            <Text
              style={{
                color: result.is_correct ? colors.success : colors.danger,
                fontFamily: FONTS.bold, fontWeight: '700',
                fontSize: 14,
                textAlign: 'center',
              }}
            >
              {result.is_correct
                ? '✅ Верно!'
                : '❌ Неверно. Правильный ответ: ' + result.correct_answer}
            </Text>
          </View>
        )}
      </View>

      {!result ? (
        <TouchableOpacity
          style={[
            s.btn,
            s.mt,
            (!answer.trim() || checking) && { opacity: 0.5 },
          ]}
          onPress={handleCheck}
          disabled={!answer.trim() || checking}
        >
          {checking ? (
            <ActivityIndicator color={colors.text} />
          ) : (
            <Text style={s.btnText}>Проверить ответ</Text>
          )}
        </TouchableOpacity>
      ) : (
        <View style={{ marginHorizontal: 16, marginTop: 20 }}>
          {result.explanation ? (
            <View style={s.explanationBox}>
              <Text style={s.explanationTitle}>📖 Разбор решения</Text>
              <Text style={s.explanationText}>{result.explanation}</Text>
            </View>
          ) : null}
          <View style={s.btnRow}>
            <TouchableOpacity
              style={[s.btn, { flex: 1 }]}
              onPress={handleNext}
            >
              <Text style={s.btnText}>
                {isLast ? '✅ Завершить тест' : 'Следующая задача →'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {result && !result.is_correct && <Chat problem={p} />}
    </Page>
  );
}
