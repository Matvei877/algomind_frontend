import React, { useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';
import s, { colors } from './styles/theme';
import { font } from './styles/fonts';
import TabBar from './components/TabBar';
import AuthScreen from './screens/AuthScreen';
import StartScreen from './screens/StartScreen';
import TestScreen from './screens/TestScreen';
import HomeScreen from './screens/HomeScreen';
import ProblemScreen from './screens/ProblemScreen';
import AccountScreen from './screens/AccountScreen';
import { Problem, fetchProgress, saveProgress, fetchAssessment, saveAssessment } from './services/api';

type Screen = 'auth' | 'start' | 'test' | 'main';

interface ProblemScreenState {
  problem: Problem;
  problems?: Problem[];
  index: number;
}

// Apply Stolzl as the default font for every <Text> and <TextInput>.
// We can't safely override fontWeight per component (RN ignores it with custom fonts),
// so screens that need Bold/Medium must use `fontFamily: FONTS.bold/medium` directly.
let fontsApplied = false;
function applyDefaultFont() {
  if (fontsApplied) return;
  const AnyText: any = Text;
  const AnyInput: any = TextInput;
  AnyText.defaultProps = AnyText.defaultProps || {};
  AnyText.defaultProps.style = [
    AnyText.defaultProps.style,
    { fontFamily: 'Stolzl-Book' },
  ];
  AnyInput.defaultProps = AnyInput.defaultProps || {};
  AnyInput.defaultProps.style = [
    AnyInput.defaultProps.style,
    { fontFamily: 'Stolzl-Book' },
  ];
  fontsApplied = true;
}

export default function App() {
  const [fontsLoaded] = useFonts({
    'Stolzl-Thin': require('./assets/fonts/Stolzl-Thin.otf'),
    'Stolzl-Light': require('./assets/fonts/Stolzl-Light.otf'),
    'Stolzl-Book': require('./assets/fonts/Stolzl-Book.otf'),
    'Stolzl-Regular': require('./assets/fonts/Stolzl-Regular.otf'),
    'Stolzl-Medium': require('./assets/fonts/Stolzl-Medium.otf'),
    'Stolzl-Bold': require('./assets/fonts/Stolzl-Bold.otf'),
  });

  if (fontsLoaded) applyDefaultFont();

  const [screen, setScreen] = useState<Screen>('auth');
  const [tab, setTab] = useState('home');
  const [auth, setAuth] = useState<{ token: string; username: string; userId: number } | null>(null);
  const [answers, setAnswers] = useState<{ readiness: string; target_score: string } | null>(null);
  const [problemScreen, setProblemScreen] = useState<ProblemScreenState | null>(null);
  const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({});

  if (!fontsLoaded) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
      </View>
    );
  }

  const onProblemOpen = (problem: Problem, problems: Problem[], index: number) => {
    setProblemScreen({ problem, problems, index });
  };

  const onProblemBack = () => {
    setProblemScreen(null);
  };

  const onSolved = (problemId: string) => {
    setSolvedIds(prev => ({ ...prev, [problemId]: true }));
    if (auth) saveProgress(auth.token, problemId);
  };

  const handleAuth = async (token: string, username: string, userId: number) => {
    setAuth({ token, username, userId });
    const [ids, assessment] = await Promise.all([
      fetchProgress(token),
      fetchAssessment(token),
    ]);
    if (ids.length > 0) {
      const map: Record<string, boolean> = {};
      ids.forEach(id => { map[id] = true; });
      setSolvedIds(map);
    }
    if (assessment) {
      setAnswers({ readiness: assessment.readiness, target_score: assessment.target_score });
    }
    if (assessment || ids.length > 0) {
      setScreen('main');
    } else {
      setScreen('start');
    }
  };

  if (screen === 'auth') {
    return <AuthScreen onAuth={handleAuth} />;
  }

  if (screen === 'start') return <StartScreen onStart={() => setScreen('test')} />;

  if (screen === 'test') {
    return (
      <TestScreen
        onDone={a => {
          setAnswers(a);
          if (auth) saveAssessment(auth.token, a);
          setScreen('main');
        }}
      />
    );
  }

  if (problemScreen) {
    return (
      <ProblemScreen
        problem={problemScreen.problem}
        problems={problemScreen.problems}
        problemIndex={problemScreen.index}
        onBack={onProblemBack}
        solvedIds={solvedIds}
        onSolved={onSolved}
      />
    );
  }

  return (
    <View style={s.flex}>
      {tab === 'home' ? (
        <HomeScreen onProblemOpen={onProblemOpen} solvedIds={solvedIds} />
      ) : (
        <AccountScreen
          answers={answers}
          solvedIds={solvedIds}
          auth={auth}
        />
      )}
      <TabBar tab={tab} setTab={setTab} />
    </View>
  );
}
