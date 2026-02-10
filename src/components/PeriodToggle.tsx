import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface PeriodToggleProps {
  selectedPeriod: 'Monthly' | 'Yearly';
  onPeriodChange: (period: 'Monthly' | 'Yearly') => void;
}

const PeriodToggle: React.FC<PeriodToggleProps> = ({
  selectedPeriod,
  onPeriodChange,
}) => {
  return (
    <View style={styles.toggleContainer}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          selectedPeriod === 'Monthly' && styles.toggleButtonActive,
        ]}
        onPress={() => onPeriodChange('Monthly')}>
        <Text
          style={[
            styles.toggleText,
            selectedPeriod === 'Monthly' && styles.toggleTextActive,
          ]}>
          Monthly
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          selectedPeriod === 'Yearly' && styles.toggleButtonActive,
        ]}
        onPress={() => onPeriodChange('Yearly')}>
        <Text
          style={[
            styles.toggleText,
            selectedPeriod === 'Yearly' && styles.toggleTextActive,
          ]}>
          Yearly
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#4A90E2',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
});

export default PeriodToggle;
