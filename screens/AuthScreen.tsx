import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
  Alert, KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import s, { colors } from '../styles/theme';
import { FONTS } from '../styles/fonts';

import { API } from '../services/apiBase';

interface AuthScreenProps {
  onAuth: (token: string, username: string, userId: number) => void;
}

export default function AuthScreen({ onAuth }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const handleAuth = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Ошибка', 'Заполните все поля');
      return;
    }
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const res = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        Alert.alert('Ошибка', data.detail || 'Что-то пошло не так');
        return;
      }
      onAuth(data.token, data.username, data.user_id);
    } catch {
      Alert.alert('Ошибка', 'Не удалось подключиться к серверу');
    } finally {
      setLoading(false);
    }
  };

  const isLogin = mode === 'login';

  const DarkPanel = (
    <View
      style={{
        backgroundColor: colors.dark,
        padding: 32,
        justifyContent: 'space-between',
        ...(isWide ? { width: '40%', minHeight: '100%' } : { borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }),
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View
          style={{
            width: 44, height: 44, borderRadius: 22,
            backgroundColor: colors.primary,
            alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 18, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text }}>A</Text>
        </View>
        <Text style={{ color: colors.white, fontSize: 18, fontFamily: FONTS.bold, fontWeight: '700' }}>AlgoMind</Text>
      </View>

      <View style={{ marginVertical: isWide ? 0 : 28 }}>
        <Text style={{ color: colors.white, fontSize: 30, fontFamily: FONTS.bold, fontWeight: '700', letterSpacing: -0.8, lineHeight: 36 }}>
          {isLogin ? 'С возвращением!' : 'Привет!'}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, marginTop: 10, lineHeight: 20 }}>
          {isLogin ? 'Войдите в аккаунт, чтобы продолжить\nподготовку к ОГЭ.' : 'Создайте аккаунт, чтобы начать\nподготовку к ОГЭ по информатике.'}
        </Text>

        {isWide && (
          <View style={{ flexDirection: 'row', gap: 24, marginTop: 40 }}>
            <View>
              <Text style={{ color: colors.primary, fontSize: 26, fontFamily: FONTS.bold, fontWeight: '700' }}>30+</Text>
              <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, fontFamily: FONTS.medium, fontWeight: '500' }}>задач</Text>
            </View>
            <View>
              <Text style={{ color: colors.primary, fontSize: 26, fontFamily: FONTS.bold, fontWeight: '700' }}>ИИ</Text>
              <Text style={{ color: 'rgba(255,255,255,0.55)', fontSize: 12, fontFamily: FONTS.medium, fontWeight: '500' }}>помощник</Text>
            </View>
          </View>
        )}
      </View>

      {isWide && <View />}
    </View>
  );

  const Form = (
    <View style={{ flex: 1, padding: isWide ? 48 : 24, justifyContent: 'center' }}>
      <Text style={{ fontSize: 26, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text, letterSpacing: -0.5 }}>
        {isLogin ? 'Войти в аккаунт' : 'Создать аккаунт'}
      </Text>
      <Text style={{ fontSize: 14, color: colors.textLight, marginTop: 6, marginBottom: 24 }}>
        {isLogin ? 'Введите ваши данные для входа' : 'Заполните поля для регистрации'}
      </Text>

      <Text style={{ fontSize: 13, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text, marginBottom: 8 }}>Имя</Text>
      <TextInput
        style={[s.input, { marginTop: 0 }]}
        placeholder="username"
        placeholderTextColor={colors.textLight}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <Text style={{ fontSize: 13, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text, marginTop: 18, marginBottom: 8 }}>Пароль</Text>
      <TextInput
        style={[s.input, { marginTop: 0 }]}
        placeholder="Введите пароль"
        placeholderTextColor={colors.textLight}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
          onPress={() => setRemember(r => !r)}
        >
          <View
            style={{
              width: 22, height: 22, borderRadius: 6,
              backgroundColor: remember ? colors.primary : colors.surface,
              borderWidth: remember ? 0 : 1.5,
              borderColor: colors.border,
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            {remember && <Text style={{ fontSize: 13, fontFamily: FONTS.bold, fontWeight: '700', color: colors.text }}>✓</Text>}
          </View>
          <Text style={{ fontSize: 13, color: colors.textSecondary, fontFamily: FONTS.medium, fontWeight: '500' }}>Запомнить меня</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={{ fontSize: 13, color: colors.primaryDark, fontFamily: FONTS.bold, fontWeight: '700' }}>Забыли пароль?</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[s.btn, { marginTop: 24, paddingVertical: 18 }, loading && { opacity: 0.6 }]}
        onPress={handleAuth}
        disabled={loading}
        activeOpacity={0.85}
      >
        {loading ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={[s.btnText, { fontSize: 16 }]}>{isLogin ? 'Войти' : 'Зарегистрироваться'}</Text>
        )}
      </TouchableOpacity>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18, gap: 6 }}>
        <Text style={{ fontSize: 14, color: colors.textLight }}>
          {isLogin ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}
        </Text>
        <TouchableOpacity onPress={() => setMode(isLogin ? 'register' : 'login')}>
          <Text style={{ fontSize: 14, color: colors.primaryDark, fontFamily: FONTS.bold, fontWeight: '700' }}>
            {isLogin ? 'Зарегистрироваться' : 'Войти'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style={isWide ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ flex: 1, flexDirection: isWide ? 'row' : 'column', backgroundColor: colors.background }}>
          {DarkPanel}
          {Form}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
