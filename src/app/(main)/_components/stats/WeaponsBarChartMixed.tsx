"use client";

import { Bar, BarChart, XAxis, YAxis } from "recharts";

import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart";
import { getReacherWeapons } from "~/utilities/reacher-data-helper";

const barColors = [
  "hsl(var(--accent))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const weaponsConfig = {
  kills: { label: "Kills" },
} satisfies ChartConfig;

const weaponsData = getReacherWeapons()
  .slice(0, barColors.length)
  .map((weapon, index) => ({ ...weapon, fill: barColors[index] }));

export function WeaponsBarChartMixed() {
  return (
    <ChartContainer config={weaponsConfig} className="size-full min-h-[200px]">
      <BarChart
        accessibilityLayer
        data={weaponsData}
        layout="vertical"
        margin={{
          left: 0,
        }}
      >
        <YAxis
          dataKey="weapon"
          type="category"
          width={80}
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value: string) =>
            value.charAt(0).toUpperCase() + value.slice(1)
          }
        />
        <XAxis dataKey="kills" type="number" hide />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Bar dataKey="kills" layout="vertical" radius={5} />
      </BarChart>
    </ChartContainer>
  );
}
