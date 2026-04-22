import React from 'react';
import { View } from 'react-native';
import Svg, { Polyline, Line, Text as SvgText } from 'react-native-svg';
import { TrajectoryPoint } from '../../types';
import { formatRupees } from '../../utils/currency';

interface TrajectoryChartProps {
  data: TrajectoryPoint[];
  actualCumulativeMax: number; 
  height?: number;
  width?: number; // assuming full screen width approximation if not provided
}

export function TrajectoryChart({ data, actualCumulativeMax, height = 200, width = 300 }: TrajectoryChartProps) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(actualCumulativeMax, ...data.map(d => d.idealCumulativeSavings));
  const minVal = Math.min(...data.map(d => Math.min(d.idealCumulativeSavings, d.projectedCumulativeSavings)));
  
  const padding = 20;
  const chartHeight = height - padding * 2;
  const chartWidth = width - padding * 2;

  const ySpread = maxVal - minVal || 1;
  const xStep = chartWidth / Math.max(1, data.length - 1);

  const idealPoints = data.map((d, i) => {
    const x = padding + i * xStep;
    const y = padding + chartHeight - ((d.idealCumulativeSavings - minVal) / ySpread) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  const projectedPoints = data.map((d, i) => {
    const x = padding + i * xStep;
    const y = padding + chartHeight - ((d.projectedCumulativeSavings - minVal) / ySpread) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <View className="bg-surface rounded-[28px] border border-border items-center justify-center py-4">
      <Svg width={width} height={height}>
        <Line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#263652" strokeWidth="1" strokeDasharray="4 4" />
        <Line x1={padding} y1={height/2} x2={width - padding} y2={height/2} stroke="#263652" strokeWidth="1" strokeDasharray="4 4" />
        <Line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#263652" strokeWidth="1" />
        <Polyline points={idealPoints} fill="none" stroke="#6C7C93" strokeWidth="2" strokeDasharray="6 6" />
        <Polyline points={projectedPoints} fill="none" stroke="#3DDC97" strokeWidth="3" />
        <SvgText x={padding} y={padding - 6} fill="#6C7C93" fontSize="11">Ideal</SvgText>
        <SvgText x={width - 72} y={padding - 6} fill="#3DDC97" fontSize="11">Projected</SvgText>
      </Svg>
    </View>
  );
}
