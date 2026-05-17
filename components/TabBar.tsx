import React, { useRef, useEffect } from 'react';
import { View, Pressable, Animated } from 'react-native';
import s, { colors } from '../styles/theme';
import Icon, { IconName } from './Icon';

interface TabBarProps {
  tab: string;
  setTab: (tab: string) => void;
}

const tabs: { key: string; icon: IconName }[] = [
  { key: 'home', icon: 'home' },
  { key: 'account', icon: 'user' },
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

const INACTIVE_SIZE = 48;
const ACTIVE_SIZE = 58;
const INACTIVE_RADIUS = 14;
const ACTIVE_RADIUS = 18;

function TabButton({
  t,
  active,
  onPress,
}: {
  t: { key: string; icon: IconName };
  active: boolean;
  onPress: () => void;
}) {
  const press = useRef(new Animated.Value(1)).current;
  const activeAnim = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(activeAnim, {
      toValue: active ? 1 : 0,
      useNativeDriver: false,
      speed: 14,
      bounciness: 8,
    }).start();
  }, [active, activeAnim]);

  const handlePress = (to: number) => {
    Animated.spring(press, {
      toValue: to,
      useNativeDriver: true,
      speed: 30,
      bounciness: 6,
    }).start();
  };

  // Both states are rounded squares — inactive smaller, active bigger.
  const size = activeAnim.interpolate({ inputRange: [0, 1], outputRange: [INACTIVE_SIZE, ACTIVE_SIZE] });
  const radius = activeAnim.interpolate({ inputRange: [0, 1], outputRange: [INACTIVE_RADIUS, ACTIVE_RADIUS] });
  const backgroundColor = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.22)'],
  });
  const iconScale = activeAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] });

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => handlePress(0.9)}
      onPressOut={() => handlePress(1)}
      style={s.tabBtn}
    >
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor,
          transform: [{ scale: press }],
        }}
      >
        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          <Icon name={t.icon} size={26} color={active ? colors.white : 'rgba(255,255,255,0.6)'} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}
