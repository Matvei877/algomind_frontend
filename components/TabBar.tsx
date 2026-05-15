import React, { useRef, useEffect } from 'react';
import { View, Text, Pressable, Animated, Easing } from 'react-native';
import s, { colors } from '../styles/theme';

interface TabBarProps {
  tab: string;
  setTab: (tab: string) => void;
}

const tabs = [
  { key: 'home', icon: '📚', label: 'Задачи' },
  { key: 'account', icon: '👤', label: 'Профиль' },
];

export default function TabBar({ tab, setTab }: TabBarProps) {
  return (
    <View style={s.tabBar}>
      {tabs.map(t => (
        <TabButton key={t.key} t={t} active={tab === t.key} onPress={() => setTab(t.key)} />
      ))}
    </View>
  );
}

function TabButton({
  t,
  active,
  onPress,
}: {
  t: { key: string; icon: string; label: string };
  active: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const bg = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(bg, {
      toValue: active ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [active, bg]);

  const press = (to: number) => {
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      speed: 30,
      bounciness: 6,
    }).start();
  };

  const backgroundColor = bg.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.2)'],
  });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => press(0.9)}
      onPressOut={() => press(1)}
      style={s.tabBtn}
    >
      <Animated.View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor,
          transform: [{ scale }],
        }}
      >
        <Text style={[s.tabIcon, active && s.tabIconActive]}>{t.icon}</Text>
      </Animated.View>
    </Pressable>
  );
}
