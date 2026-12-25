import { useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { T } from '@/components/ui';
import { colors, font, radius } from '@/constants/theme';
import { compactRupiah } from '@/lib/format';

type Series = { name: string; color: string; values: number[] };

const PAD = { top: 30, right: 12, bottom: 28, left: 64 };

function niceMax(value: number) {
  if (value <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

function smooth(points: { x: number; y: number }[]) {
  return points.reduce((d, p, i) => {
    if (i === 0) return `M${p.x},${p.y}`;
    const prev = points[i - 1];
    const mid = (prev.x + p.x) / 2;
    return `${d} C${mid},${prev.y} ${mid},${p.y} ${p.x},${p.y}`;
  }, '');
}

export function AreaChart({ series, labels, height = 190 }: { series: Series[]; labels: string[]; height?: number }) {
  const [width, setWidth] = useState(0);
  const uid = useId();
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const innerW = width - PAD.left - PAD.right;
  const innerH = height - PAD.top - PAD.bottom;
  const base = PAD.top + innerH;
  const x = (i: number) => PAD.left + (labels.length > 1 ? (innerW * i) / (labels.length - 1) : innerW / 2);
  const y = (value: number) => PAD.top + innerH * (1 - value / max);

  let peak = { s: 0, i: 0 };
  series.forEach((s, si) => s.values.forEach((v, i) => v > series[peak.s].values[peak.i] && (peak = { s: si, i })));
  const peakValue = series[peak.s].values[peak.i];
  const bubbleX = Math.min(Math.max(x(peak.i), PAD.left + 25), width - PAD.right - 25);

  return (
    <View
      style={{ height }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="image"
      accessibilityLabel={series.map((s) => `${s.name}: ${s.values.map((v, i) => `${labels[i]} ${compactRupiah(v)}`).join(', ')}`).join('. ')}>
      {width > 0 && (
        <Svg width={width} height={height}>
          <Defs>
            {series.map((s) => (
              <LinearGradient key={s.name} id={`${uid}-${s.name}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={s.color} stopOpacity={0.32} />
                <Stop offset="1" stopColor={s.color} stopOpacity={0} />
              </LinearGradient>
            ))}
          </Defs>
          {[0, 0.5, 1].map((t) => (
            <Line key={t} x1={PAD.left} x2={width - PAD.right} y1={y(max * t)} y2={y(max * t)} stroke={colors.border} strokeWidth={1} />
          ))}
          {[0, 0.5, 1].map((t) => (
            <SvgText key={t} x={PAD.left - 8} y={y(max * t) + 4} fontSize={12} fontFamily={font.medium} fill={colors.muted} textAnchor="end">
              {compactRupiah(max * t)}
            </SvgText>
          ))}
          {labels.map((label, i) => (
            <SvgText key={i} x={x(i)} y={height - 6} fontSize={12} fontFamily={font.medium} fill={colors.muted} textAnchor="middle">
              {label}
            </SvgText>
          ))}
          {series.map((s) => {
            const line = smooth(s.values.map((v, i) => ({ x: x(i), y: y(v) })));
            return (
              <Path key={`fill-${s.name}`} d={`${line} L${x(labels.length - 1)},${base} L${x(0)},${base} Z`} fill={`url(#${uid}-${s.name})`} />
            );
          })}
          {series.map((s) => (
            <Path
              key={`line-${s.name}`}
              d={smooth(s.values.map((v, i) => ({ x: x(i), y: y(v) })))}
              stroke={s.color}
              strokeWidth={2.5}
              strokeLinecap="round"
              fill="none"
            />
          ))}
          {peakValue > 0 && (
            <>
              <Line x1={x(peak.i)} x2={x(peak.i)} y1={y(peakValue)} y2={base} stroke={series[peak.s].color} strokeWidth={1} strokeDasharray="3 3" />
              <Circle cx={x(peak.i)} cy={y(peakValue)} r={5} fill="#FFFFFF" stroke={series[peak.s].color} strokeWidth={2.5} />
              <Rect x={bubbleX - 25} y={y(peakValue) - 28} width={50} height={18} rx={6} fill="#FFFFFF" />
              <SvgText x={bubbleX} y={y(peakValue) - 15} fontSize={11} fontFamily={font.bold} fill={colors.text} textAnchor="middle">
                {compactRupiah(peakValue)}
              </SvgText>
            </>
          )}
        </Svg>
      )}
    </View>
  );
}

export function Donut({ share, size = 64, label, empty }: { share: number; size?: number; label: string; empty?: boolean }) {
  const uid = useId();
  const stroke = size * 0.17;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }} accessibilityRole="image" accessibilityLabel={label}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.primary} />
            <Stop offset="1" stopColor="#4FA3F7" />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={empty ? colors.surfaceSoft : colors.accent} strokeWidth={stroke} fill="none" />
        {!empty && share >= 1 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={`url(#${uid})`} strokeWidth={stroke} fill="none" />}
        {!empty && share > 0 && share < 1 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={`url(#${uid})`}
            strokeWidth={stroke}
            strokeDasharray={`${circumference * share} ${circumference}`}
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
    </View>
  );
}

export function MiniBars({ values, color = colors.primary, height = 36 }: { values: number[]; color?: string; height?: number }) {
  const max = Math.max(...values, 1);
  return (
    <View style={[styles.bars, { height }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {values.map((v, i) => (
        <View
          key={i}
          style={[styles.bar, { height: Math.max(3, (v / max) * height), backgroundColor: color, opacity: i === values.length - 1 ? 1 : 0.45 }]}
        />
      ))}
    </View>
  );
}

export function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <View style={styles.legend}>
      {items.map((item) => (
        <View key={item.name} style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <T variant="small" color={colors.muted}>
            {item.name}
          </T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  bar: { width: 6, borderRadius: radius.full },
  legend: { flexDirection: 'row', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
