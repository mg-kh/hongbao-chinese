import { DonutChart, type DonutChartCell } from "@mantine/charts";

interface Props {
  data: DonutChartCell[];
  total: number;
}

/**
 * Kept in its own module so the chart library (recharts) is code-split out of
 * the dashboard's initial bundle and loaded only when a chart renders.
 */
const BreakdownDonut: React.FC<Props> = ({ data, total }) => (
  <DonutChart
    data={data}
    size={160}
    thickness={24}
    paddingAngle={2}
    withTooltip
    tooltipDataSource="segment"
    chartLabel={total.toLocaleString("en-US")}
    pieProps={{ isAnimationActive: false }}
  />
);

export default BreakdownDonut;
