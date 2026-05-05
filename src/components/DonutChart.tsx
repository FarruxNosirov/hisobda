import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';

interface DonutChartData {
  value: number;
  color: string;
  text?: string;
}

interface DonutChartProps {
  data: DonutChartData[];
  size?: number;
  radius?: number;
  innerRadius?: number;
  innerCircleColor?: string;
  centerLabelComponent?: () => React.ReactNode;
}

const DonutChart: React.FC<DonutChartProps> = ({
  data,
  size: _size = 200,
  radius = 100,
  innerRadius = 70,
  innerCircleColor = '#FFFFFF',
  centerLabelComponent,
}) => {
  return (
    <View style={styles.container}>
      <PieChart
        data={data}
        radius={radius}
        innerRadius={innerRadius}
        innerCircleColor={innerCircleColor}
        centerLabelComponent={centerLabelComponent}
        donut
        focusOnPress
        textColor="#000"
        textSize={12}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DonutChart;
