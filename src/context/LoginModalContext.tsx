import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LoginFormBody } from '../components/LoginFormBody';
import { rootNavigationRef } from '../navigation/navigationRef';
import { radius, spacing as themeSpacing, useTheme } from '../theme';

type OpenOpts = {
  onSuccess?: () => void;
};

type LoginModalContextValue = {
  openLoginModal: (opts?: OpenOpts) => void;
  closeLoginModal: () => void;
};

const LoginModalContext = createContext<LoginModalContextValue | null>(null);

export function LoginModalProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  const onSuccessRef = useRef<(() => void) | undefined>(undefined);
  const insets = useSafeAreaInsets();

  const modalStyles = useMemo(
    () =>
      StyleSheet.create({
        flex: { flex: 1, justifyContent: 'flex-end' },
        backdrop: {
          ...StyleSheet.absoluteFillObject,
        },
        backdropGrad: {
          ...StyleSheet.absoluteFillObject,
        },
        keyboard: { flex: 1, justifyContent: 'flex-end' },
        sheetOuter: {
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: 2,
          overflow: 'hidden',
          marginHorizontal: 0,
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -8 },
              shadowOpacity: 0.35,
              shadowRadius: 24,
            },
            android: { elevation: 20 },
          }),
        },
        sheetGrad: {
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          overflow: 'hidden',
        },
        sheetInner: {
          backgroundColor: colors.bgCard,
          paddingHorizontal: themeSpacing.lg,
          paddingTop: themeSpacing.sm,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        handle: {
          width: 44,
          height: 5,
          borderRadius: 3,
          backgroundColor: colors.border,
          alignSelf: 'center',
          marginBottom: themeSpacing.md,
        },
        goldLine: {
          height: 3,
          borderRadius: 2,
          backgroundColor: colors.gold,
          marginBottom: themeSpacing.md,
          opacity: 0.85,
        },
        sheetHeader: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: themeSpacing.sm,
        },
        titleBlock: { flex: 1, paddingRight: themeSpacing.sm },
        sheetKicker: {
          color: colors.gold,
          fontSize: 11,
          fontWeight: '800',
          letterSpacing: 2,
          marginBottom: 4,
        },
        sheetTitle: { color: colors.cream, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
        closeBtn: {
          width: 44,
          height: 44,
          borderRadius: 22,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        },
      }),
    [colors]
  );

  const closeLoginModal = useCallback(() => {
    setVisible(false);
    onSuccessRef.current = undefined;
  }, []);

  const openLoginModal = useCallback((opts?: OpenOpts) => {
    onSuccessRef.current = opts?.onSuccess;
    setVisible(true);
  }, []);

  const afterLogin = useCallback(() => {
    onSuccessRef.current?.();
    closeLoginModal();
  }, [closeLoginModal]);

  const goRegister = useCallback(() => {
    closeLoginModal();
    if (rootNavigationRef.isReady()) {
      rootNavigationRef.navigate('Register');
    }
  }, [closeLoginModal]);

  const value = useMemo(
    () => ({ openLoginModal, closeLoginModal }),
    [openLoginModal, closeLoginModal]
  );

  return (
    <LoginModalContext.Provider value={value}>
      {children}
      <Modal
        visible={visible}
        animationType="none"
        transparent
        onRequestClose={closeLoginModal}
        statusBarTranslucent
      >
        {visible ? (
          <View style={modalStyles.flex}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeLoginModal} accessibilityRole="button">
              <Animated.View entering={FadeIn.duration(240)} style={modalStyles.backdrop}>
                <LinearGradient
                  colors={['rgba(0,0,0,0.45)', 'rgba(6,4,2,0.92)']}
                  style={modalStyles.backdropGrad}
                />
              </Animated.View>
            </Pressable>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={modalStyles.keyboard}
            >
              <Animated.View entering={SlideInDown.springify().damping(18).stiffness(200)}>
                <View style={modalStyles.sheetOuter}>
                  <LinearGradient
                    colors={[colors.gold + '99', colors.goldMuted + '44', colors.bgCard]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0.15 }}
                    style={modalStyles.sheetGrad}
                  >
                    <View
                      style={[
                        modalStyles.sheetInner,
                        { paddingBottom: Math.max(insets.bottom, themeSpacing.lg) },
                      ]}
                    >
                      <View style={modalStyles.handle} />
                      <View style={modalStyles.goldLine} />
                      <View style={modalStyles.sheetHeader}>
                        <View style={modalStyles.titleBlock}>
                          <Text style={modalStyles.sheetKicker}>WELCOME</Text>
                          <Text style={modalStyles.sheetTitle}>Sign in</Text>
                        </View>
                        <Pressable
                          onPress={closeLoginModal}
                          style={({ pressed }) => [modalStyles.closeBtn, pressed && { opacity: 0.85 }]}
                          accessibilityLabel="Close sign in"
                        >
                          <Ionicons name="close" size={24} color={colors.cream} />
                        </Pressable>
                      </View>
                      <LoginFormBody compact onSuccess={afterLogin} onRegisterPress={goRegister} />
                    </View>
                  </LinearGradient>
                </View>
              </Animated.View>
            </KeyboardAvoidingView>
          </View>
        ) : null}
      </Modal>
    </LoginModalContext.Provider>
  );
}

export function useLoginModal() {
  const ctx = useContext(LoginModalContext);
  if (!ctx) throw new Error('useLoginModal must be used within LoginModalProvider');
  return ctx;
}
