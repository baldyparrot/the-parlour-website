import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import ICQFlower from '../components/ICQFlower';
import { colors, spacing, radius, fontSizes, fontWeights } from '../theme';
import { RootStackParamList } from '../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [uin, setUin] = useState('847293610');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const btnScale = useRef(new Animated.Value(1)).current;

  const handleLogin = () => {
    if (!uin.trim()) return;
    setLoading(true);
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.96, duration: 100, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
    setTimeout(() => {
      setLoading(false);
      navigation.replace('Main');
    }, 800);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoWrap}>
          <ICQFlower size={72} />
          <Text style={styles.logoText}>ICQ</Text>
          <Text style={styles.logoSub}>Messenger</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign in</Text>
          <Text style={styles.cardSub}>Enter your ICQ UIN and password</Text>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>ICQ Number (UIN)</Text>
            <TextInput
              style={styles.input}
              value={uin}
              onChangeText={setUin}
              placeholder="e.g. 123456789"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              returnKeyType="next"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={colors.textMuted}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
          </View>

          <TouchableOpacity
            style={styles.rememberRow}
            onPress={() => setRememberMe(!rememberMe)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
              {rememberMe && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.rememberText}>Remember me</Text>
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: btnScale }] }}>
            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnLoading]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={loading}
            >
              <Text style={styles.loginBtnText}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity style={styles.forgotBtn} activeOpacity={0.7}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.signupRow}>
          <Text style={styles.signupLabel}>New to ICQ? </Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.signupLink}>Create a free account →</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.bottomNote}>
          🔒 Your messages are end-to-end encrypted
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgPrimary,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: 48,
  },
  logoWrap: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  logoText: {
    fontSize: 42,
    fontWeight: fontWeights.heavy,
    color: colors.icqGreen,
    letterSpacing: 6,
    marginTop: spacing.md,
  },
  logoSub: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: -2,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    padding: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: fontSizes.xxl,
    fontWeight: fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardSub: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  fieldWrap: {
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: fontWeights.medium,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.icqGreen,
    borderColor: colors.icqGreen,
  },
  checkmark: {
    color: colors.textInverse,
    fontSize: 13,
    fontWeight: fontWeights.bold,
  },
  rememberText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  loginBtn: {
    backgroundColor: colors.icqGreen,
    borderRadius: radius.md,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  loginBtnLoading: {
    backgroundColor: colors.icqGreenDark,
  },
  loginBtnText: {
    color: colors.textInverse,
    fontSize: fontSizes.md,
    fontWeight: fontWeights.bold,
    letterSpacing: 0.5,
  },
  forgotBtn: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  forgotText: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  signupRow: {
    flexDirection: 'row',
    marginTop: spacing.xxl,
    alignItems: 'center',
  },
  signupLabel: {
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
  },
  signupLink: {
    fontSize: fontSizes.sm,
    color: colors.icqGreen,
    fontWeight: fontWeights.medium,
  },
  bottomNote: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
});
