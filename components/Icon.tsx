import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

// PNG icons from SmartTutor UI kit (Flaticon UIcons set).
const ICONS = {
  home: require('../assets/icons/home.png'),
  user: require('../assets/icons/user.png'),
  'user-rounded': require('../assets/icons/user-rounded.png'),
  check: require('../assets/icons/check.png'),
  'chevron-down': require('../assets/icons/chevron-down.png'),
  'arrow-up': require('../assets/icons/arrow-up.png'),
  cross: require('../assets/icons/cross.png'),
  pencil: require('../assets/icons/pencil.png'),
  bell: require('../assets/icons/bell.png'),
  book: require('../assets/icons/book.png'),
  'paper-plane': require('../assets/icons/paper-plane.png'),
  chart: require('../assets/icons/chart.png'),
  search: require('../assets/icons/search.png'),
  'graduation-cap': require('../assets/icons/graduation-cap.png'),
  // Topic icons (Uicons Regular Rounded)
  'topic-text': require('../assets/icons/topics/text.png'),
  'topic-key': require('../assets/icons/topics/key.png'),
  'topic-thinking': require('../assets/icons/topics/thinking.png'),
  'topic-map': require('../assets/icons/topics/map.png'),
  'topic-folder': require('../assets/icons/topics/folder.png'),
  'topic-bulb': require('../assets/icons/topics/bulb.png'),
  'topic-chart': require('../assets/icons/topics/chart.png'),
  'topic-refresh': require('../assets/icons/topics/refresh.png'),
  'topic-list-check': require('../assets/icons/topics/list-check.png'),
  'topic-calculator': require('../assets/icons/topics/calculator.png'),
  'topic-globe': require('../assets/icons/topics/globe.png'),
  'topic-tree': require('../assets/icons/topics/tree.png'),
  'topic-square-root': require('../assets/icons/topics/square-root.png'),
  'topic-grid': require('../assets/icons/topics/grid.png'),
  'topic-wifi': require('../assets/icons/topics/wifi.png'),
};

// Maps OGE topic number (1-15) to icon name
export const TOPIC_ICONS: Record<number, keyof typeof ICONS> = {
  1: 'topic-text',
  2: 'topic-key',
  3: 'topic-thinking',
  4: 'topic-map',
  5: 'topic-folder',
  6: 'topic-bulb',
  7: 'topic-chart',
  8: 'topic-refresh',
  9: 'topic-list-check',
  10: 'topic-calculator',
  11: 'topic-globe',
  12: 'topic-tree',
  13: 'topic-square-root',
  14: 'topic-grid',
  15: 'topic-wifi',
};

export type IconName = keyof typeof ICONS;

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ImageStyle>;
}

export default function Icon({ name, size = 22, color, style }: IconProps) {
  return (
    <Image
      source={ICONS[name]}
      style={[
        { width: size, height: size, resizeMode: 'contain' },
        color ? { tintColor: color } : null,
        style,
      ]}
    />
  );
}
