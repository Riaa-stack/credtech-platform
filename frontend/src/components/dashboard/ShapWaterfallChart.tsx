import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { useMemo } from "react";

export interface ShapFactor {
  feature: string;
  direction: string;
  weight: number;
  message: string;
}

export interface ShapWaterfallChartProps {
  factors: ShapFactor[];
  baseScore?: number;
}

export function ShapWaterfallChart({ factors, baseScore = 650 }: ShapWaterfallChartProps) {
  const data = useMemo(() => {
    let currentScore = baseScore;
    const chartData = [
      {
        name: "Base Score",
        start: 0,
        end: baseScore,
        value: baseScore,
        type: "base",
        label: "Starting point",
      },
    ];

    const sortedFactors = [...factors].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
    
    for (const factor of sortedFactors.slice(0, 5)) {
      const isPositive = factor.direction === "helping";
      const start = currentScore;
      const end = isPositive ? currentScore + factor.weight : currentScore - factor.weight;
      
      chartData.push({
        name: factor.feature.replace(/_/g, ' '),
        start,
        end,
        value: factor.weight,
        type: isPositive ? "positive" : "negative",
        label: factor.message,
      });
      
      currentScore = end;
    }

    chartData.push({
      name: "Final Score",
      start: 0,
      end: currentScore,
      value: currentScore,
      type: "final",
      label: "Predicted score",
    });

    return chartData;
  }, [factors, baseScore]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="rounded-xl border border-border/60 bg-card p-3 shadow-elegant text-sm">
          <p className="font-semibold capitalize text-foreground">{data.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{data.label}</p>
          <p className="mt-2 font-num font-bold">
            {data.type === "positive" ? "+" : data.type === "negative" ? "-" : ""}{data.value.toFixed(1)} pts
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 20, right: 20, left: -20, bottom: 20 }}
          layout="horizontal"
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="var(--color-muted-foreground)" 
            fontSize={10}
            tickFormatter={(val) => val.length > 10 ? val.substring(0, 10) + '...' : val}
            angle={-25}
            textAnchor="end"
          />
          <YAxis stroke="var(--color-muted-foreground)" fontSize={11} domain={['dataMin - 20', 'dataMax + 20']} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--color-primary)', opacity: 0.05 }} />
          <ReferenceLine y={baseScore} stroke="var(--color-muted-foreground)" strokeDasharray="3 3" />
          
          <Bar dataKey="end" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => {
              // For the waterfall visual trick, we can't easily draw floating bars with a single Y value without a custom shape.
              // But we can approximate it or just use Recharts composed chart if we wanted floating.
              // Given Recharts doesn't natively support waterfall, a simple bar chart of the absolute value 
              // or using an area approach is common, but let's color code it.
              
              let fill = "var(--color-primary)"; // base / final
              if (entry.type === "positive") fill = "var(--color-success)";
              if (entry.type === "negative") fill = "var(--color-warning)";
              
              return <Cell key={`cell-${index}`} fill={fill} />;
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
