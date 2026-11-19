import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface DeliveryDatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  minDate?: Date;
  label?: string;
}

export const DeliveryDatePicker: React.FC<DeliveryDatePickerProps> = ({
  value,
  onChange,
  minDate = new Date(),
  label = 'Delivery Date',
}) => {
  const [isFullCalendarOpen, setIsFullCalendarOpen] = useState(false);

  // Month & year for full calendar modal
  const [calViewDate, setCalViewDate] = useState<Date>(new Date(value));

  // Direct manual date text entry inside modal (DD/MM/YYYY)
  const [manualDay, setManualDay] = useState('');
  const [manualMonth, setManualMonth] = useState('');
  const [manualYear, setManualYear] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  // Normalization helper (zero out time to midnight local)
  const toMidnight = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const todayMidnight = toMidnight(minDate);
  const selectedMidnight = toMidnight(value);

  // Calculate days from today
  const diffTime = selectedMidnight.getTime() - todayMidnight.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  // Human friendly relative tag
  const getRelativeText = () => {
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays > 1) return `In ${diffDays} days`;
    return `${Math.abs(diffDays)} days ago`;
  };

  // Formatted date string (e.g., Saturday, 28 Nov 2026)
  const formattedFullDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(value);

  // Step -1 / +1 day
  const handleStepDay = (step: number) => {
    const nextDate = new Date(selectedMidnight);
    nextDate.setDate(nextDate.getDate() + step);
    if (nextDate.getTime() >= todayMidnight.getTime()) {
      onChange(nextDate);
    }
  };

  // Set preset days from today
  const handleSetPreset = (days: number) => {
    const target = new Date(todayMidnight);
    target.setDate(target.getDate() + days);
    onChange(target);
  };

  // Generate next 28 days for the horizontal strip
  const stripDays: Array<{
    date: Date;
    dayNum: number;
    dayName: string;
    monthName: string;
    isToday: boolean;
    isTomorrow: boolean;
    isSelected: boolean;
  }> = [];

  const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNamesShort = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  for (let i = 0; i < 28; i++) {
    const d = new Date(todayMidnight);
    d.setDate(d.getDate() + i);

    const isSel = d.getTime() === selectedMidnight.getTime();
    stripDays.push({
      date: d,
      dayNum: d.getDate(),
      dayName: i === 0 ? 'TODAY' : i === 1 ? 'TOM' : dayNamesShort[d.getDay()],
      monthName: monthNamesShort[d.getMonth()],
      isToday: i === 0,
      isTomorrow: i === 1,
      isSelected: isSel,
    });
  }

  // Sync modal view date when modal opens
  useEffect(() => {
    if (isFullCalendarOpen) {
      setCalViewDate(new Date(value));
      setManualDay(String(value.getDate()).padStart(2, '0'));
      setManualMonth(String(value.getMonth() + 1).padStart(2, '0'));
      setManualYear(String(value.getFullYear()));
      setManualError(null);
    }
  }, [isFullCalendarOpen, value]);

  // Handle manual date apply
  const handleApplyManualDate = () => {
    setManualError(null);
    const d = parseInt(manualDay, 10);
    const m = parseInt(manualMonth, 10) - 1; // 0-indexed
    const y = parseInt(manualYear, 10);

    if (isNaN(d) || isNaN(m) || isNaN(y) || d < 1 || d > 31 || m < 0 || m > 11 || y < 2024 || y > 2035) {
      setManualError('Please enter a valid day (1-31), month (1-12) & year.');
      return;
    }

    const testDate = new Date(y, m, d);
    if (testDate.getMonth() !== m) {
      setManualError('Invalid date for this month.');
      return;
    }

    if (toMidnight(testDate).getTime() < todayMidnight.getTime()) {
      setManualError('Delivery date cannot be in the past.');
      return;
    }

    onChange(testDate);
    setIsFullCalendarOpen(false);
  };

  // Calendar calculations for modal
  const calYear = calViewDate.getFullYear();
  const calMonth = calViewDate.getMonth();
  const fullMonthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const daysInCalMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfCalMonth = new Date(calYear, calMonth, 1).getDay(); // 0 = Sun

  // Build grid in 7-column rows
  const calRows: Array<Array<Date | null>> = [];
  let currentRow: Array<Date | null> = [];

  // Pad beginning of month
  for (let i = 0; i < firstDayOfCalMonth; i++) {
    currentRow.push(null);
  }

  for (let day = 1; day <= daysInCalMonth; day++) {
    currentRow.push(new Date(calYear, calMonth, day));
    if (currentRow.length === 7) {
      calRows.push(currentRow);
      currentRow = [];
    }
  }

  // Pad end of month
  if (currentRow.length > 0) {
    while (currentRow.length < 7) {
      currentRow.push(null);
    }
    calRows.push(currentRow);
  }

  const presets = [
    { days: 3, label: '+3 Days' },
    { days: 5, label: '+5 Days' },
    { days: 7, label: '+1 Week' },
    { days: 10, label: '+10 Days' },
    { days: 14, label: '+2 Weeks' },
  ];

  return (
    <View style={styles.container}>
      {/* Label and Pick on Calendar Link */}
      <View style={styles.topHeaderRow}>
        <Text style={styles.label}>{label} *</Text>
        <Pressable
          onPress={() => setIsFullCalendarOpen(true)}
          style={styles.openCalendarLink}
          hitSlop={6}
        >
          <Ionicons name="calendar-outline" size={15} color={Colors.burgundy} />
          <Text style={styles.openCalendarLinkText}>Full Calendar 📅</Text>
        </Pressable>
      </View>

      {/* Prominent Stepper Hero Card */}
      <View style={[styles.heroCard, Layout.cardShadow]}>
        <View style={styles.heroTextCol}>
          <Text style={styles.heroSubLabel}>Ready for Collection:</Text>
          <Text style={styles.heroDateText}>{formattedFullDate}</Text>
          <View style={styles.relativeBadge}>
            <Ionicons name="time-outline" size={13} color={Colors.burgundyDark} />
            <Text style={styles.relativeBadgeText}>{getRelativeText()}</Text>
          </View>
        </View>

        {/* Stepper Buttons (-1 Day / +1 Day) */}
        <View style={styles.stepperContainer}>
          <Pressable
            onPress={() => handleStepDay(-1)}
            disabled={diffDays <= 0}
            android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }}
            style={[styles.stepperBtn, diffDays <= 0 && styles.stepperBtnDisabled]}
            hitSlop={6}
            accessibilityLabel="Subtract 1 day"
          >
            <Ionicons
              name="remove"
              size={18}
              color={diffDays <= 0 ? Colors.borderDark : Colors.burgundyDark}
            />
          </Pressable>

          <Text style={styles.stepperDivider}>|</Text>

          <Pressable
            onPress={() => handleStepDay(1)}
            android_ripple={{ color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }}
            style={styles.stepperBtn}
            hitSlop={6}
            accessibilityLabel="Add 1 day"
          >
            <Ionicons name="add" size={18} color={Colors.burgundyDark} />
          </Pressable>
        </View>
      </View>

      {/* Horizontal Day Strip (Next 28 Days Carousel) */}
      <View style={styles.stripHeaderRow}>
        <Text style={styles.stripHelperText}>Tap any day to choose:</Text>
        <Text style={styles.stripScrollHint}>Scroll for more →</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        contentContainerStyle={styles.stripScrollContainer}
      >
        {stripDays.map((item, idx) => (
          <Pressable
            key={`strip-${idx}`}
            onPress={() => onChange(item.date)}
            android_ripple={{ color: 'rgba(217, 190, 145, 0.3)' }}
            style={[
              styles.dayPill,
              item.isSelected && styles.dayPillSelected,
              item.isToday && !item.isSelected && styles.dayPillToday,
            ]}
          >
            <Text
              style={[
                styles.dayPillDayName,
                item.isSelected && styles.dayPillTextSelected,
                item.isToday && !item.isSelected && styles.dayPillDayNameToday,
              ]}
            >
              {item.dayName}
            </Text>

            <Text
              style={[
                styles.dayPillNum,
                item.isSelected && styles.dayPillTextSelected,
                item.isToday && !item.isSelected && styles.dayPillNumToday,
              ]}
            >
              {item.dayNum}
            </Text>

            <Text
              style={[
                styles.dayPillMonth,
                item.isSelected && styles.dayPillMonthSelected,
              ]}
            >
              {item.monthName}
            </Text>

            {item.isSelected && (
              <View style={styles.pillCheckmark}>
                <Ionicons name="checkmark" size={10} color={Colors.textWhite} />
              </View>
            )}
          </Pressable>
        ))}
      </ScrollView>

      {/* Quick Shortcut Preset Chips */}
      <View style={styles.presetGrid}>
        {presets.map((p) => {
          const isPresetActive = diffDays === p.days;
          return (
            <Pressable
              key={p.days}
              onPress={() => handleSetPreset(p.days)}
              android_ripple={{ color: 'rgba(112, 45, 67, 0.15)' }}
              style={[
                styles.presetChip,
                isPresetActive && styles.presetChipActive,
              ]}
            >
              {isPresetActive && (
                <View style={styles.activeDot} />
              )}
              <Text
                style={[
                  styles.presetChipText,
                  isPresetActive && styles.presetChipTextActive,
                ]}
              >
                {p.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* ================= FULL CALENDAR & MANUAL DATE MODAL ================= */}
      <Modal
        visible={isFullCalendarOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsFullCalendarOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Choose Delivery Date</Text>
                <Text style={styles.modalSubtitle}>Pick on calendar or type exact date</Text>
              </View>

              <Pressable
                onPress={() => setIsFullCalendarOpen(false)}
                style={styles.modalCloseBtn}
                hitSlop={8}
              >
                <Ionicons name="close" size={22} color={Colors.textDark} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} overScrollMode="never">
              {/* Month Navigator */}
              <View style={styles.monthNavRow}>
                <Pressable
                  onPress={() =>
                    setCalViewDate(new Date(calYear, calMonth - 1, 1))
                  }
                  style={styles.monthNavBtn}
                  hitSlop={6}
                >
                  <Ionicons name="chevron-back" size={20} color={Colors.burgundy} />
                </Pressable>

                <Text style={styles.monthNavTitle}>
                  {fullMonthNames[calMonth]} {calYear}
                </Text>

                <Pressable
                  onPress={() =>
                    setCalViewDate(new Date(calYear, calMonth + 1, 1))
                  }
                  style={styles.monthNavBtn}
                  hitSlop={6}
                >
                  <Ionicons name="chevron-forward" size={20} color={Colors.burgundy} />
                </Pressable>
              </View>

              {/* Days of week header */}
              <View style={styles.daysHeaderRow}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
                  <View key={i} style={styles.dayHeaderCol}>
                    <Text
                      style={[
                        styles.dayHeaderText,
                        (i === 0 || i === 6) && styles.weekendText,
                      ]}
                    >
                      {d}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Month Calendar Grid (7 columns per row) */}
              <View style={styles.calendarBody}>
                {calRows.map((row, rowIdx) => (
                  <View key={`row-${rowIdx}`} style={styles.calendarRow}>
                    {row.map((cellDate, colIdx) => {
                      if (!cellDate) {
                        return <View key={`empty-${colIdx}`} style={styles.calCell} />;
                      }

                      const cellTime = toMidnight(cellDate).getTime();
                      const isPast = cellTime < todayMidnight.getTime();
                      const isSelected = cellTime === selectedMidnight.getTime();
                      const isToday = cellTime === todayMidnight.getTime();

                      return (
                        <Pressable
                          key={`date-${cellDate.getDate()}`}
                          onPress={() => {
                            if (!isPast) {
                              onChange(cellDate);
                              setIsFullCalendarOpen(false);
                            }
                          }}
                          disabled={isPast}
                          style={[
                            styles.calCell,
                            isSelected && styles.calCellSelected,
                            isToday && !isSelected && styles.calCellToday,
                          ]}
                        >
                          <Text
                            style={[
                              styles.calCellText,
                              isSelected && styles.calCellTextSelected,
                              isToday && !isSelected && styles.calCellTextToday,
                              isPast && styles.calCellTextPast,
                            ]}
                          >
                            {cellDate.getDate()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>

              {/* Manual Date Entry Section */}
              <View style={styles.manualEntryCard}>
                <Text style={styles.manualEntryTitle}>Or Type Exact Date (DD / MM / YYYY):</Text>
                {manualError && (
                  <Text style={styles.manualErrorText}>{manualError}</Text>
                )}
                <View style={styles.manualInputsRow}>
                  <TextInput
                    style={styles.manualInput}
                    placeholder="DD"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="numeric"
                    maxLength={2}
                    value={manualDay}
                    onChangeText={setManualDay}
                  />
                  <Text style={styles.manualSlash}>/</Text>
                  <TextInput
                    style={styles.manualInput}
                    placeholder="MM"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="numeric"
                    maxLength={2}
                    value={manualMonth}
                    onChangeText={setManualMonth}
                  />
                  <Text style={styles.manualSlash}>/</Text>
                  <TextInput
                    style={[styles.manualInput, { width: 70 }]}
                    placeholder="YYYY"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="numeric"
                    maxLength={4}
                    value={manualYear}
                    onChangeText={setManualYear}
                  />
                  <Pressable
                    onPress={handleApplyManualDate}
                    style={styles.manualApplyBtn}
                  >
                    <Text style={styles.manualApplyText}>Apply</Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>

            {/* Modal Bottom Confirm Button */}
            <Pressable
              onPress={() => setIsFullCalendarOpen(false)}
              style={styles.modalConfirmBtn}
            >
              <Text style={styles.modalConfirmText}>
                Confirm Date ({formattedFullDate})
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  topHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  label: {
    ...Typography.bodyBold,
    color: Colors.textDark,
    fontSize: 14,
  },
  openCalendarLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.champagneSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1,
    borderColor: Colors.champagne,
  },
  openCalendarLinkText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 12,
  },
  heroCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1.5,
    borderColor: Colors.champagneDark,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  heroTextCol: {
    flex: 1,
  },
  heroSubLabel: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroDateText: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 16,
    marginTop: 2,
  },
  relativeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.champagneSoft,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Layout.borderRadiusPill,
    marginTop: 5,
  },
  relativeBadgeText: {
    ...Typography.captionBold,
    color: Colors.burgundyDark,
    fontSize: 11,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1.5,
    borderColor: Colors.champagne,
    paddingHorizontal: 4,
    paddingVertical: 3,
    marginLeft: Spacing.sm,
  },
  stepperBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  stepperBtnDisabled: {
    opacity: 0.35,
  },
  stepperDivider: {
    color: Colors.borderDark,
    opacity: 0.4,
    marginHorizontal: 3,
    fontSize: 16,
  },
  stripHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  stripHelperText: {
    ...Typography.captionBold,
    color: Colors.textDark,
    fontSize: 12,
  },
  stripScrollHint: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
  },
  stripScrollContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 6,
  },
  dayPill: {
    width: 62,
    height: 74,
    borderRadius: Layout.borderRadiusMedium,
    backgroundColor: Colors.surfaceMuted,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    position: 'relative',
  },
  dayPillSelected: {
    backgroundColor: Colors.burgundy,
    borderColor: Colors.champagneDark,
    elevation: 3,
  },
  dayPillToday: {
    borderColor: Colors.burgundy,
    backgroundColor: Colors.champagneLight,
  },
  dayPillDayName: {
    ...Typography.captionBold,
    color: Colors.textMuted,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  dayPillDayNameToday: {
    color: Colors.burgundyDark,
    fontWeight: '800',
  },
  dayPillNum: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 18,
    lineHeight: 22,
    marginVertical: 1,
  },
  dayPillNumToday: {
    color: Colors.burgundyDark,
    fontWeight: '800',
  },
  dayPillMonth: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  dayPillTextSelected: {
    color: Colors.textWhite,
    fontWeight: '800',
  },
  dayPillMonthSelected: {
    color: Colors.champagne,
    fontWeight: '700',
  },
  pillCheckmark: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.champagneDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: Spacing.xs + 2,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusPill,
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
  },
  presetChipActive: {
    backgroundColor: Colors.burgundy,
    borderColor: Colors.burgundyDark,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.champagne,
  },
  presetChipText: {
    ...Typography.caption,
    color: Colors.textDark,
    fontWeight: '600',
    fontSize: 12,
  },
  presetChipTextActive: {
    color: Colors.textWhite,
    fontWeight: '800',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(40, 30, 35, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Platform.OS === 'android' ? Spacing.lg : Spacing.xl,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.headerSmall,
    color: Colors.textDark,
    fontSize: 18,
  },
  modalSubtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
    fontSize: 12,
  },
  modalCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surfaceMuted,
    paddingVertical: 6,
    paddingHorizontal: Spacing.sm,
    borderRadius: Layout.borderRadiusMedium,
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  monthNavTitle: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 16,
  },
  daysHeaderRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: 4,
  },
  dayHeaderCol: {
    flex: 1,
    alignItems: 'center',
  },
  dayHeaderText: {
    ...Typography.captionBold,
    color: Colors.textMuted,
    fontSize: 12,
  },
  weekendText: {
    color: Colors.burgundy,
  },
  calendarBody: {
    marginBottom: Spacing.md,
  },
  calendarRow: {
    flexDirection: 'row',
    marginVertical: 2,
  },
  calCell: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    marginHorizontal: 1,
  },
  calCellSelected: {
    backgroundColor: Colors.burgundy,
  },
  calCellToday: {
    backgroundColor: Colors.champagneLight,
    borderWidth: 1.5,
    borderColor: Colors.champagneDark,
  },
  calCellText: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 14,
    fontWeight: '600',
  },
  calCellTextSelected: {
    color: Colors.textWhite,
    fontWeight: '800',
  },
  calCellTextToday: {
    color: Colors.burgundyDark,
    fontWeight: '800',
  },
  calCellTextPast: {
    color: Colors.borderDark,
    opacity: 0.35,
  },
  manualEntryCard: {
    backgroundColor: Colors.surfaceMuted,
    borderRadius: Layout.borderRadiusMedium,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: Spacing.md,
  },
  manualEntryTitle: {
    ...Typography.captionBold,
    color: Colors.textDark,
    fontSize: 12,
    marginBottom: 6,
  },
  manualErrorText: {
    ...Typography.caption,
    color: Colors.errorText,
    fontSize: 11,
    marginBottom: 6,
  },
  manualInputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  manualInput: {
    width: 48,
    height: 40,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    borderRadius: Layout.borderRadiusSmall,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  manualSlash: {
    fontSize: 16,
    color: Colors.textMuted,
    fontWeight: '700',
  },
  manualApplyBtn: {
    backgroundColor: Colors.burgundy,
    paddingHorizontal: 14,
    height: 40,
    borderRadius: Layout.borderRadiusSmall,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  manualApplyText: {
    ...Typography.captionBold,
    color: Colors.textWhite,
    fontSize: 12,
  },
  modalConfirmBtn: {
    backgroundColor: Colors.burgundy,
    paddingVertical: 14,
    borderRadius: Layout.borderRadiusMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    ...Typography.buttonText,
    color: Colors.textWhite,
    fontSize: 15,
  },
});
