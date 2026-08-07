import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRegisterUser } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuth } = useAuth();

  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const registerMutation = useRegisterUser();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await registerMutation.mutateAsync({
        data: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        },
      });
      await setAuth(result.user, result.token);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Registration failed. Please try again.';
      Alert.alert('Registration Failed', msg);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topInset + 8,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Create Account</Text>
        <View style={{ width: 32 }} />
      </View>

      <KeyboardAwareScrollViewCompat
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.brandSection}>
          <View style={[styles.brandIcon, { backgroundColor: colors.primary }]}>
            <Ionicons name="fish-outline" size={28} color={colors.primaryForeground} />
          </View>
          <Text style={[styles.brandTitle, { color: colors.foreground }]}>
            Join Sea-Shop
          </Text>
          <Text style={[styles.brandSub, { color: colors.mutedForeground }]}>
            Get fresh fish delivered to your door
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {[
            {
              label: 'Full Name',
              value: name,
              onChange: setName,
              icon: 'person-outline',
              placeholder: 'John Doe',
              keyboardType: 'default' as const,
              textContentType: 'name' as const,
              autoCapitalize: 'words' as const,
            },
            {
              label: 'Email',
              value: email,
              onChange: setEmail,
              icon: 'mail-outline',
              placeholder: 'you@example.com',
              keyboardType: 'email-address' as const,
              textContentType: 'emailAddress' as const,
              autoCapitalize: 'none' as const,
            },
            {
              label: 'Phone Number',
              value: phone,
              onChange: setPhone,
              icon: 'call-outline',
              placeholder: '+91 9876543210',
              keyboardType: 'phone-pad' as const,
              textContentType: 'telephoneNumber' as const,
              autoCapitalize: 'none' as const,
            },
          ].map((field) => (
            <View key={field.label} style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{field.label}</Text>
              <View
                style={[
                  styles.inputContainer,
                  { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
                ]}
              >
                <Ionicons name={field.icon as never} size={18} color={colors.mutedForeground} />
                <TextInput
                  style={[styles.textInput, { color: colors.foreground }]}
                  placeholder={field.placeholder}
                  placeholderTextColor={colors.mutedForeground}
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType={field.keyboardType}
                  textContentType={field.textContentType}
                  autoCapitalize={field.autoCapitalize}
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>
          ))}

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Password</Text>
            <View
              style={[
                styles.inputContainer,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} />
              <TextInput
                style={[styles.textInput, { color: colors.foreground }]}
                placeholder="Min. 6 characters"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleRegister}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.registerBtn,
              { backgroundColor: registerMutation.isPending ? colors.muted : colors.primary },
            ]}
            onPress={handleRegister}
            disabled={registerMutation.isPending}
            activeOpacity={0.9}
          >
            {registerMutation.isPending ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.registerBtnText, { color: colors.primaryForeground }]}>
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginPrompt}>
            <Text style={[styles.loginPromptText, { color: colors.mutedForeground }]}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={() => router.replace('/auth/login')}>
              <Text style={[styles.loginLink, { color: colors.primary }]}>Sign in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700' as const },
  scrollContent: { padding: 24, gap: 28 },
  brandSection: { alignItems: 'center' as const, gap: 10 },
  brandIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  brandTitle: { fontSize: 20, fontWeight: '700' as const, textAlign: 'center' as const },
  brandSub: { fontSize: 14, textAlign: 'center' as const },
  form: { gap: 16 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 14, fontWeight: '600' as const },
  inputContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  textInput: { flex: 1, fontSize: 15, padding: 0 },
  registerBtn: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center' as const,
    marginTop: 4,
  },
  registerBtnText: { fontSize: 16, fontWeight: '700' as const },
  loginPrompt: {
    flexDirection: 'row' as const,
    justifyContent: 'center' as const,
    gap: 6,
    marginTop: 4,
  },
  loginPromptText: { fontSize: 14 },
  loginLink: { fontSize: 14, fontWeight: '600' as const },
});
