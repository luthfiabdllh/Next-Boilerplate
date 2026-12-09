'use client';
// ⚠️ MOCK — hard-coded demo data. Replace with a TanStack Query hook per project.

import { Pie, PieChart, type PieLabelRenderProps } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { cn } from '@/lib/utils';

export type CategoryMixDatum = {
  category: string;
  share: number;
};

const data: readonly CategoryMixDatum[] = [
  { category: 'Apparel', share: 22 },
  { category: 'Accessories', share: 22 },
  { category: 'Others', share: 24 },
  { category: 'Home & living', share: 14 },
  { category: 'Footwear', share: 18 },
];

/**
 * Slice i uses --chart-(i+1): a monochrome ramp from most to least prominent,
 * inverted between light and dark mode (see globals.css). The same color feeds
 * both the slice and its legend entry.
 */
const sliceColor = (index: number) => `hsl(var(--chart-${(index % 5) + 1}))`;

const chartConfig: ChartConfig = {
  share: { label: 'Share' },
  ...Object.fromEntries(
    data.map((item, index) => [`s${index}`, { label: item.category, color: sliceColor(index) }]),
  ),
};

const pieData = data.map((item, index) => ({
  key: `s${index}`,
  share: item.share,
  fill: sliceColor(index),
}));

const RADIAN = Math.PI / 180;

/**
 * Percentage centered in the slice. The first three (most prominent) slices
 * get background-colored text, the lighter-contrast ones foreground text, so
 * labels stay readable in both themes.
 */
function SliceLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  value,
  index,
}: PieLabelRenderProps) {
  const radius = Number(innerRadius) + (Number(outerRadius) - Number(innerRadius)) / 2;
  const angle = -Number(midAngle) * RADIAN;

  return (
    <text
      x={Number(cx) + radius * Math.cos(angle)}
      y={Number(cy) + radius * Math.sin(angle)}
      textAnchor="middle"
      dominantBaseline="central"
      className={cn('text-xs font-bold', index < 3 ? 'fill-background' : 'fill-foreground')}
    >
      {value}%
    </text>
  );
}

export function CategoryRankChart() {
  return (
    <Card className="flex flex-col justify-between border-border/70 bg-card shadow-xs">
      <CardHeader className="pb-1">
        <CardTitle className="text-base font-semibold">Revenue Share by Category</CardTitle>
        <CardDescription className="text-xs">Last 7 days.</CardDescription>
      </CardHeader>
      <CardContent className="my-auto p-2">
        <ChartContainer className="aspect-auto h-60 w-full" config={chartConfig}>
          <PieChart accessibilityLayer>
            <Pie
              cornerRadius={0}
              data={pieData}
              dataKey="share"
              innerRadius={52}
              nameKey="key"
              outerRadius="82%"
              stroke="hsl(var(--card))"
              strokeWidth={3}
              label={SliceLabel}
              labelLine={false}
            />
            <ChartLegend
              content={
                <ChartLegendContent
                  className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 pt-3 text-[11px] text-muted-foreground"
                  nameKey="key"
                />
              }
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
