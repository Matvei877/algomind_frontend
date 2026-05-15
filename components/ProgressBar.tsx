import React from 'react';
import { View, Text } from 'react-native';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';

interface ProgressBarProps {
  current: number;
  total: number;
}

export default function ProgressBar({ current, total }: ProgressBarProps) {
  const pct = total > 0 ? (current / total) * 100 : 0;

  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center',
      paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12,
      gap: 14,
    }}>
      <View style={{ flex: 1, height: 10, backgroundColor: colors.surface, borderRadius: 5, overflow: 'hidden' }}>
        <View style={{ width: `${pct}%` as any, height: '100%', backgroundColor: colors.primaryDark, borderRadius: 5 }} />
      </View>
      <Text style={{ fontSize: 13, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text }}>{current}/{total}</Text>
    </View>
  );
}
