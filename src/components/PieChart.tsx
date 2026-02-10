import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PieChartProps {
  title?: string;
  subtext?: string;
}

const PieChart: React.FC<PieChartProps> = ({
  title = 'Pie Chart',
  subtext = 'Visual representation',
}) => {
  return (
    <View style={styles.pieChartContainer}>
      <View style={styles.pieChart}>
        <Text style={styles.pieChartText}>{title}</Text>
        <Text style={styles.pieChartSubtext}>{subtext}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  pieChartContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  pieChart: {
    width: 200,
    height: 200,
    borderRadius: 100,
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
});

export default PieChart;
