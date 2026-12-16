import type { ReactNode } from "react";

export interface CompleteMetric {
  value: ReactNode;
  label: string;
}

/** Shared three-up summary row for completion screens. */
export function CompleteMetrics({ metrics }: { metrics: CompleteMetric[] }) {
  return (
    <div className="complete-metrics">
      {metrics.map((metric) => (
        <div key={metric.label} className="complete-metric">
          <span className="complete-metric-value">{metric.value}</span>
          <span className="complete-metric-label">{metric.label}</span>
        </div>
      ))}
    </div>
  );
}
