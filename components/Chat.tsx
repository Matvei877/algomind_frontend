import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';
import Icon from './Icon';
import { sendChatMessage, Problem } from '../services/api';

interface ChatProps {
  problem: Pick<Problem, 'id'>;
}

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

export default function Chat({ problem }: ChatProps) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const ref = useRef<ScrollView>(null);

  const send = async () => {
    if (!input.trim() || loading) return;
    const m: Msg = { role: 'user', content: input.trim() };
    setMsgs(prev => [...prev, m]);
    setInput('');
    setLoading(true);
    try {
      const d = await sendChatMessage(
        [...msgs, m].map(msg => ({ role: msg.role, content: msg.content })),
        problem.id
      );
      setMsgs(prev => [...prev, { role: 'assistant', content: d.reply }]);
    } catch {
      setMsgs(prev => [
        ...prev,
        { role: 'assistant', content: 'Ошибка связи с сервером' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.chatBox}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: colors.primaryLight,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
          }}
        >
          <Icon name="paper-plane" size={14} color={colors.primaryDark} />
        </View>
        <Text style={s.chatTitle}>ИИ-помощник</Text>
      </View>
      <ScrollView
        ref={ref}
        style={s.chatList}
        onContentSizeChange={() => ref.current?.scrollToEnd()}
      >
        {msgs.length === 0 ? (
          <Text style={s.empty}>Задайте вопрос о задаче</Text>
        ) : (
          msgs.map((m, i) => (
            <View key={i} style={[s.bubble, m.role === 'user' ? s.u : s.b]}>
              <Text style={[s.msg, m.role === 'user' ? s.uTxt : s.bTxt]}>
                {m.content}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
      {loading && (
        <ActivityIndicator
          size="small"
          color={colors.primaryDark}
          style={{ marginBottom: 8 }}
        />
      )}
      <View style={s.chatInputRow}>
        <TextInput
          style={s.chatInput}
          value={input}
          onChangeText={setInput}
          placeholder="Напишите сообщение..."
          placeholderTextColor={colors.textLight}
          multiline
        />
        <TouchableOpacity
          style={[s.sendBtn, (!input.trim() || loading) && s.sendOff]}
          onPress={send}
          disabled={!input.trim() || loading}
        >
          <Text style={{ color: colors.white, fontSize: 16, lineHeight: 18, fontFamily: FONTS.medium, marginTop: -1 }}>
            ↑
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
