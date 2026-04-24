import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { api } from '../api/client';
import { describeApiError } from '../api/errors';
import { showAppDialog } from '../context/AppDialogContext';
import { WaveSeparator } from '../components/WaveSeparator';
import type { RoomsStackParamList } from '../navigation/types';
import { radius, spacing, useTheme } from '../theme';
import type { RoomDetail } from '../types/api';

type R = RouteProp<RoomsStackParamList, 'BookStay'>;
type Nav = NativeStackNavigationProp<RoomsStackParamList>;

function toYmd(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function BookStayScreen() {
  const { colors } = useTheme();
  const { params } = useRoute<R>();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: { flex: 1, backgroundColor: colors.bg },
        pad: { padding: spacing.lg, paddingBottom: 48 },
        center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
        roomName: { color: colors.cream, fontSize: 22, fontWeight: '800' },
        summary: { color: colors.textMuted, marginTop: 6 },
        total: { color: colors.gold, fontSize: 18, fontWeight: '800', marginTop: spacing.md, marginBottom: spacing.lg },
        label: { color: colors.cream, fontWeight: '700', marginBottom: 6, marginTop: spacing.md },
        dateBtn: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.md,
          padding: spacing.md,
          borderWidth: 1,
          borderColor: colors.border,
        },
        dateTxt: { color: colors.cream, fontSize: 16 },
        stepRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
        step: {
          width: 48,
          height: 48,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.border,
        },
        stepTxt: { color: colors.gold, fontSize: 22, fontWeight: '800' },
        stepVal: { color: colors.cream, fontSize: 20, fontWeight: '800', minWidth: 32, textAlign: 'center' },
        input: {
          backgroundColor: colors.bgCard,
          borderRadius: radius.md,
          padding: spacing.md,
          color: colors.cream,
          borderWidth: 1,
          borderColor: colors.border,
          marginBottom: spacing.sm,
        },
        multi: { minHeight: 88, textAlignVertical: 'top' },
        cta: {
          backgroundColor: colors.gold,
          borderRadius: radius.lg,
          padding: spacing.md,
          alignItems: 'center',
          marginTop: spacing.xl,
        },
        ctaTxt: { color: colors.onGold, fontWeight: '800', fontSize: 16 },
      }),
    [colors]
  );

  const { data: room, isLoading } = useQuery({
    queryKey: ['room', params.slug],
    queryFn: async () => {
      const { data } = await api.get<RoomDetail>(`/rooms/${params.slug}/`);
      return data;
    },
  });

  const tomorrow = useMemo(() => {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    t.setHours(12, 0, 0, 0);
    return t;
  }, []);
  const dayAfter = useMemo(() => {
    const t = new Date(tomorrow);
    t.setDate(t.getDate() + 2);
    return t;
  }, [tomorrow]);

  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(dayAfter);
  const [guests, setGuests] = useState(1);
  const [special, setSpecial] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guestNames, setGuestNames] = useState<string[]>(['']);
  const [showIn, setShowIn] = useState(false);
  const [showOut, setShowOut] = useState(false);

  useEffect(() => {
    if (room) {
      setGuests((g) => Math.min(Math.max(1, g), room.max_guests));
    }
  }, [room]);

  useEffect(() => {
    setGuestNames((prev) => {
      const cap = room?.max_guests ?? 8;
      const g = Math.min(Math.max(1, guests), cap);
      const next = prev.slice(0, g);
      while (next.length < g) next.push('');
      return next;
    });
  }, [guests, room?.max_guests]);

  const nights = useMemo(() => {
    const ms = checkOut.getTime() - checkIn.getTime();
    const n = Math.ceil(ms / (1000 * 60 * 60 * 24));
    return Math.max(1, n);
  }, [checkIn, checkOut]);

  const total = room ? Number(room.price_per_night) * nights : 0;

  const bookingMut = useMutation({
    mutationFn: async () => {
      if (!room) throw new Error('Room missing');
      const gCount = Math.min(guests, room.max_guests);
      const names = guestNames.slice(0, gCount);
      const guest_details = names.map((full_name, i) => ({
        full_name: full_name.trim(),
        phone: i === 0 ? phone.trim() : '',
        email: i === 0 ? email.trim() : '',
      }));
      await api.post('/bookings/', {
        room: room.id,
        check_in: toYmd(checkIn),
        check_out: toYmd(checkOut),
        guests: gCount,
        special_requests: special,
        guest_details,
        payment_method: 'upi',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      showAppDialog({
        title: 'Request received',
        message: 'Your booking is pending confirmation from the hotel.',
        tone: 'success',
        dismissOnBackdrop: false,
        buttons: [
          {
            text: 'View bookings',
            variant: 'primary',
            onPress: () => {
              const tab = navigation.getParent();
              navigation.popToTop();
              tab?.navigate('Bookings');
            },
          },
        ],
      });
    },
    onError: (err: unknown) => {
      showAppDialog({
        title: 'Could not book',
        message: describeApiError(err, 'Could not create booking.'),
        tone: 'danger',
      });
    },
  });

  const onSubmit = () => {
    if (!room) return;
    if (checkOut <= checkIn) {
      showAppDialog({ title: 'Dates', message: 'Check-out must be after check-in.', tone: 'warning' });
      return;
    }
    const gCount = Math.min(guests, room.max_guests);
    const names = guestNames.slice(0, gCount);
    if (names.some((n) => !n.trim())) {
      showAppDialog({
        title: 'Guests',
        message: `Please enter all ${gCount} guest name(s).`,
        tone: 'warning',
      });
      return;
    }
    if (!phone.trim() || !email.trim()) {
      showAppDialog({
        title: 'Contact',
        message: 'Primary guest phone and email are required.',
        tone: 'warning',
      });
      return;
    }
    bookingMut.mutate();
  };

  if (isLoading || !room) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
      <Animated.View entering={FadeInDown.springify().damping(16)}>
        <Text style={styles.roomName}>{room.name}</Text>
        <Text style={styles.summary}>
          {nights} night{nights > 1 ? 's' : ''} · up to {room.max_guests} guests
        </Text>
        <Text style={styles.total}>Estimated total · ₹{total.toLocaleString('en-IN')}</Text>

        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />

        <Text style={styles.label}>Check-in</Text>
        <Pressable style={styles.dateBtn} onPress={() => setShowIn(true)}>
          <Text style={styles.dateTxt}>{toYmd(checkIn)}</Text>
        </Pressable>
        {showIn ? (
          <DateTimePicker
            value={checkIn}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date()}
            onChange={(_, d) => {
              setShowIn(Platform.OS === 'ios');
              if (d) {
                setCheckIn(d);
                if (d >= checkOut) {
                  const o = new Date(d);
                  o.setDate(o.getDate() + 1);
                  setCheckOut(o);
                }
              }
            }}
          />
        ) : null}

        <Text style={styles.label}>Check-out</Text>
        <Pressable style={styles.dateBtn} onPress={() => setShowOut(true)}>
          <Text style={styles.dateTxt}>{toYmd(checkOut)}</Text>
        </Pressable>
        {showOut ? (
          <DateTimePicker
            value={checkOut}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            minimumDate={new Date(checkIn.getTime() + 86400000)}
            onChange={(_, d) => {
              setShowOut(Platform.OS === 'ios');
              if (d) setCheckOut(d);
            }}
          />
        ) : null}

        <Text style={styles.label}>Number of guests</Text>
        <View style={styles.stepRow}>
          <Pressable style={styles.step} onPress={() => setGuests((g) => Math.max(1, g - 1))}>
            <Text style={styles.stepTxt}>−</Text>
          </Pressable>
          <Text style={styles.stepVal}>{guests}</Text>
          <Pressable
            style={styles.step}
            onPress={() => setGuests((g) => Math.min(room.max_guests, g + 1))}
          >
            <Text style={styles.stepTxt}>+</Text>
          </Pressable>
        </View>

        <WaveSeparator colorTop={colors.surface} colorBottom={colors.bg} />

        <Text style={styles.label}>Guest names</Text>
        {guestNames.map((name, i) => (
          <TextInput
            key={i}
            style={styles.input}
            placeholder={`Guest ${i + 1} full name`}
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={(t) => {
              setGuestNames((prev) => {
                const copy = [...prev];
                copy[i] = t;
                return copy;
              });
            }}
          />
        ))}

        <WaveSeparator colorTop={colors.bg} colorBottom={colors.surface} />

        <Text style={styles.label}>Primary contact</Text>
        <TextInput
          style={styles.input}
          placeholder="Phone"
          placeholderTextColor={colors.textMuted}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Special requests (optional)</Text>
        <TextInput
          style={[styles.input, styles.multi]}
          placeholder="Late arrival, dietary notes…"
          placeholderTextColor={colors.textMuted}
          value={special}
          onChangeText={setSpecial}
          multiline
        />

        <WaveSeparator colorTop={colors.surface} colorBottom={colors.bg} />

        <Pressable style={styles.cta} onPress={onSubmit} disabled={bookingMut.isPending}>
          <Text style={styles.ctaTxt}>{bookingMut.isPending ? 'Submitting…' : 'Confirm reservation'}</Text>
        </Pressable>
      </Animated.View>
    </ScrollView>
  );
}
