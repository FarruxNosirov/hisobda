import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import DonutChart from './DonutChart';

interface ExpenseCategory {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

interface PieChartPlaceholderProps {
  categories?: ExpenseCategory[];
  size?: number;
  type?: 'expense' | 'income';
}

const PieChartPlaceholder: React.FC<PieChartPlaceholderProps> = ({
  categories = [],
  size = 200,
  type = 'expense',
}) => {
  const { t } = useTranslation();
  // Convert categories to chart data format
  const chartData = categories.map(category => ({
    value: category.percentage,
    color: category.color,
    text: `${category.percentage}%`,
  }));

  // Center label component
  const CenterLabel = () => (
    <View style={styles.centerLabel}>
      <Text style={styles.centerLabelText}>{t('statistics.total')}</Text>
      <Text style={styles.centerLabelSubtext}>{type === 'income' ? t('statistics.income_tab') : t('statistics.expense_tab')}</Text>
    </View>
  );

  // If no categories, show placeholder
  if (categories.length === 0) {
    return (
      <View style={styles.pieChartContainer}>
        <View style={[styles.pieChart, { width: size, height: size, borderRadius: size / 2 }]}>
          <Text style={styles.pieChartText}>Pie Chart</Text>
          <Text style={styles.pieChartSubtext}>Visual representation</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.pieChartContainer}>
      <DonutChart
        data={chartData}
        radius={size / 2}
        innerRadius={size / 2 - 30}
        innerCircleColor="#FFFFFF"
        centerLabelComponent={CenterLabel}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  pieChartContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChart: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E5',
  },
  pieChartText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  pieChartSubtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  centerLabel: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  centerLabelSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

export default PieChartPlaceholder;
