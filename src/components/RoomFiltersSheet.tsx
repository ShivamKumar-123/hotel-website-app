import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { radius, spacing, useTheme } from '../theme';

export type RoomFilters = {
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  hasAc?: boolean;
  hasBalcony?: boolean;
  gardenFacing?: boolean;
  washroomType?: 'western' | 'indian';
  ordering?: 'price_per_night' | '-price_per_night' | '-is_featured,name';
};

export function countActiveFilters(f: RoomFilters): number {
  let n = 0;
  if (f.guests != null) n++;
  if (f.minPrice != null || f.maxPrice != null) n++;
  if (f.hasAc) n++;
  if (f.hasBalcony) n++;
  if (f.gardenFacing) n++;
  if (f.washroomType) n++;
  if (f.ordering && f.ordering !== '-is_featured,name') n++;
  return n;
}

type Props = {
  visible: boolean;
  initial: RoomFilters;
  onClose: () => void;
  onApply: (f: RoomFilters) => void;
};

const GUEST_OPTIONS = [1, 2, 3, 4, 5];

export function RoomFiltersSheet({ visible, initial, onClose, onApply }: Props) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<RoomFilters>(initial);
  const [minPriceStr, setMinPriceStr] = useState(initial.minPrice?.toString() ?? '');
  const [maxPriceStr, setMaxPriceStr] = useState(initial.maxPrice?.toString() ?? '');

  useEffect(() => {
    if (visible) {
      setDraft(initial);
      setMinPriceStr(initial.minPrice?.toString() ?? '');
      setMaxPriceStr(initial.maxPrice?.toString() ?? '');
    }
  }, [visible, initial]);

  const styles = StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: colors.bg,
      borderTopLeftRadius: radius.xl,
      borderTopRightRadius: radius.xl,
      maxHeight: '88%',
      borderWidth: 1,
      borderColor: colors.border,
    },
    handle: {
      alignSelf: 'center',
      width: 42,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginTop: spacing.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    title: { color: colors.cream, fontSize: 20, fontWeight: '800' },
    closeBtn: { padding: 4 },
    section: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
    label: {
      color: colors.cream,
      fontSize: 14,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginBottom: spacing.sm,
    },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.bgCard,
    },
    chipActive: { borderColor: colors.gold, backgroundColor: colors.gold + '22' },
    chipTxt: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
    chipTxtActive: { color: colors.gold },
    priceRow: { flexDirection: 'row', gap: spacing.sm },
    priceInput: {
      flex: 1,
      backgroundColor: colors.bgCard,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 12,
      color: colors.cream,
      borderWidth: 1,
      borderColor: colors.border,
    },
    toggleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 10,
    },
    toggleLbl: { color: colors.cream, fontSize: 15, fontWeight: '600' },
    footer: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      paddingBottom: Platform.OS === 'ios' ? spacing.md : spacing.lg,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.bg,
    },
    resetBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    resetTxt: { color: colors.cream, fontWeight: '700' },
    applyBtn: {
      flex: 2,
      paddingVertical: 14,
      borderRadius: radius.md,
      backgroundColor: colors.gold,
      alignItems: 'center',
    },
    applyTxt: { color: colors.onGold, fontWeight: '800', fontSize: 15 },
  });

  const setField = <K extends keyof RoomFilters>(k: K, v: RoomFilters[K]) =>
    setDraft((prev) => ({ ...prev, [k]: v }));

  const parseNum = (s: string): number | undefined => {
    const n = parseInt(s.replace(/[^\d]/g, ''), 10);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const handleApply = () => {
    onApply({
      ...draft,
      minPrice: parseNum(minPriceStr),
      maxPrice: parseNum(maxPriceStr),
    });
  };

  const handleReset = () => {
    setDraft({});
    setMinPriceStr('');
    setMaxPriceStr('');
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={12}>
              <Ionicons name="close" size={24} color={colors.cream} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <Text style={styles.label}>Guests</Text>
              <View style={styles.chipRow}>
                {GUEST_OPTIONS.map((g) => {
                  const active = draft.guests === g;
                  return (
                    <Pressable
                      key={g}
                      onPress={() => setField('guests', active ? undefined : g)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
                        {g}
                        {g === 5 ? '+' : ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Price per night (₹)</Text>
              <View style={styles.priceRow}>
                <TextInput
                  placeholder="Min"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={minPriceStr}
                  onChangeText={setMinPriceStr}
                  style={styles.priceInput}
                />
                <TextInput
                  placeholder="Max"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={maxPriceStr}
                  onChangeText={setMaxPriceStr}
                  style={styles.priceInput}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Washroom</Text>
              <View style={styles.chipRow}>
                {(['western', 'indian'] as const).map((w) => {
                  const active = draft.washroomType === w;
                  return (
                    <Pressable
                      key={w}
                      onPress={() => setField('washroomType', active ? undefined : w)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
                        {w === 'western' ? 'Western' : 'Indian'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Amenities</Text>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLbl}>Air conditioning</Text>
                <Switch
                  value={!!draft.hasAc}
                  onValueChange={(v) => setField('hasAc', v || undefined)}
                  trackColor={{ true: colors.gold, false: colors.border }}
                  thumbColor={colors.cream}
                />
              </View>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLbl}>Balcony</Text>
                <Switch
                  value={!!draft.hasBalcony}
                  onValueChange={(v) => setField('hasBalcony', v || undefined)}
                  trackColor={{ true: colors.gold, false: colors.border }}
                  thumbColor={colors.cream}
                />
              </View>
              <View style={styles.toggleRow}>
                <Text style={styles.toggleLbl}>Garden facing</Text>
                <Switch
                  value={!!draft.gardenFacing}
                  onValueChange={(v) => setField('gardenFacing', v || undefined)}
                  trackColor={{ true: colors.gold, false: colors.border }}
                  thumbColor={colors.cream}
                />
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.label}>Sort by</Text>
              <View style={styles.chipRow}>
                {([
                  { key: '-is_featured,name', label: 'Featured' },
                  { key: 'price_per_night', label: 'Price: low to high' },
                  { key: '-price_per_night', label: 'Price: high to low' },
                ] as const).map((opt) => {
                  const active = (draft.ordering ?? '-is_featured,name') === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => setField('ordering', opt.key)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{opt.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          <SafeAreaView edges={['bottom']} style={styles.footer}>
            <Pressable onPress={handleReset} style={styles.resetBtn}>
              <Text style={styles.resetTxt}>Reset</Text>
            </Pressable>
            <Pressable onPress={handleApply} style={styles.applyBtn}>
              <Text style={styles.applyTxt}>Apply filters</Text>
            </Pressable>
          </SafeAreaView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
