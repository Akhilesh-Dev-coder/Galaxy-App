import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Typography, Layout } from '../../constants';

interface CalendarDatePickerProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  minDate?: Date;
}

export const CalendarDatePicker: React.FC<CalendarDatePickerProps> = ({
  selectedDate,
  onSelectDate,
  minDate = new Date(),
}) => {
  // Current month being viewed
  const [viewDate, setViewDate] = useState<Date>(new Date(selectedDate));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Days in current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // First day of month (0 = Sun, 1 = Mon, ...)
  const firstDayIndex = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  // Zero out time for clean comparison
  const normalizeDate = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  const minDateTime = normalizeDate(minDate);
  const selectedDateTime = normalizeDate(selectedDate);

  // Generate calendar grid cells
  const calendarCells = [];
  // Empty cells before month starts
  for (let i = 0; i < firstDayIndex; i++) {
    calendarCells.push(null);
  }
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(new Date(year, month, day));
  }

  return (
    <View style={styles.calendarContainer}>
      {/* Month & Year Navigation Header */}
      <View style={styles.monthHeader}>
        <Pressable
          onPress={handlePrevMonth}
          android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
          style={styles.navBtn}
          hitSlop={8}
        >
          <Ionicons name="chevron-back" size={20} color={Colors.burgundy} />
        </Pressable>

        <Text style={styles.monthTitle}>
          {monthNames[month]} {year}
        </Text>

        <Pressable
          onPress={handleNextMonth}
          android_ripple={{ color: 'rgba(112, 45, 67, 0.1)', borderless: true, radius: 20 }}
          style={styles.navBtn}
          hitSlop={8}
        >
          <Ionicons name="chevron-forward" size={20} color={Colors.burgundy} />
        </Pressable>
      </View>

      {/* Days of Week Header */}
      <View style={styles.daysOfWeekRow}>
        {daysOfWeek.map((dayName, idx) => (
          <Text
            key={idx}
            style={[
              styles.dayOfWeekText,
              (idx === 0 || idx === 6) && styles.weekendText,
            ]}
          >
            {dayName}
          </Text>
        ))}
      </View>

      {/* Dates Grid */}
      <View style={styles.datesGrid}>
        {calendarCells.map((dateObj, index) => {
          if (!dateObj) {
            return <View key={`empty-${index}`} style={styles.emptyCell} />;
          }

          const cellDateTime = normalizeDate(dateObj);
          const isSelected = cellDateTime === selectedDateTime;
          const isPast = cellDateTime < minDateTime;
          const isToday = cellDateTime === normalizeDate(new Date());

          return (
            <Pressable
              key={`day-${dateObj.getDate()}`}
              onPress={() => {
                if (!isPast) {
                  onSelectDate(dateObj);
                }
              }}
              disabled={isPast}
              android_ripple={
                !isPast
                  ? { color: 'rgba(112, 45, 67, 0.15)', borderless: true, radius: 20 }
                  : undefined
              }
              style={[
                styles.dateCell,
                isSelected && styles.dateCellSelected,
                isToday && !isSelected && styles.dateCellToday,
              ]}
            >
              <Text
                style={[
                  styles.dateText,
                  isSelected && styles.dateTextSelected,
                  isPast && styles.dateTextPast,
                  isToday && !isSelected && styles.dateTextToday,
                ]}
              >
                {dateObj.getDate()}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  calendarContainer: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.borderRadiusMedium,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  monthTitle: {
    ...Typography.bodyBold,
    color: Colors.burgundyDark,
    fontSize: 16,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  daysOfWeekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: Spacing.xs,
  },
  dayOfWeekText: {
    width: '14.28%',
    textAlign: 'center',
    ...Typography.caption,
    color: Colors.textMuted,
    fontWeight: '700',
    fontSize: 12,
  },
  weekendText: {
    color: Colors.burgundy,
  },
  datesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCell: {
    width: '14.28%',
    height: 38,
  },
  dateCell: {
    width: '14.28%',
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 2,
    borderRadius: 19,
  },
  dateCellSelected: {
    backgroundColor: Colors.burgundy,
  },
  dateCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.champagneDark,
    backgroundColor: Colors.champagneLight,
  },
  dateText: {
    ...Typography.bodyRegular,
    color: Colors.textDark,
    fontSize: 14,
    fontWeight: '500',
  },
  dateTextSelected: {
    color: Colors.textWhite,
    fontWeight: '800',
  },
  dateTextToday: {
    color: Colors.burgundyDark,
    fontWeight: '700',
  },
  dateTextPast: {
    color: Colors.borderDark,
    opacity: 0.4,
  },
});
