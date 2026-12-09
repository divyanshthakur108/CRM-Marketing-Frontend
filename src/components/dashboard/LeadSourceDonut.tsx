import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { prefersReducedMotion } from '../../lib/motion';

export interface LeadSourceDonutProps {
  sourceAttribution?: Array<{
    source: string;
    leads: number;
    percentage: number;
  }>;
  isLoading?: boolean;
}

const PALETTE = [
  '#10B981', // Emerald
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#64748B', // Slate
];

export function LeadSourceDonut({
  sourceAttribution = [],
  isLoading = false,
}: LeadSourceDonutProps) {
  const totalLeads = useMemo(() => {
    return sourceAttribution.reduce((acc, curr) => acc + (curr.leads || 0), 0);
  }, [sourceAttribution]);

  const chartData = useMemo(() => {
    return sourceAttribution.map((item, idx) => ({
      name: item.source.replace(/_/g, ' '),
      leads: item.leads,
      percentage: item.percentage,
      color: PALETTE[idx % PALETTE.length],
    }));
  }, [sourceAttribution]);

  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] space-y-4">
        <div className="h-6 w-36 bg-app-surface-muted rounded-md animate-pulse" />
        <div className="h-60 w-full bg-app-surface-muted rounded-full animate-pulse" />
      </div>
    );
  }

  const hasData = chartData.length > 0 && totalLeads > 0;

  return (
    <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="pb-4 border-b border-app-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-ink">Lead Sources</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Acquisition channels across {totalLeads} buyer leads
            </p>
          </div>
          <div className="h-8 w-8 rounded-lg bg-emerald-50 text-feedback-success flex items-center justify-center">
            <PieIcon className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Chart & Donut Center */}
      <div className="pt-4 flex flex-col items-center justify-center">
        {!hasData ? (
          <div className="h-60 flex flex-col items-center justify-center text-center p-4">
            <PieIcon className="w-10 h-10 text-ink-muted/40 mb-2" />
            <p className="text-sm font-semibold text-ink">No Lead Attribution Yet</p>
            <p className="text-xs text-ink-muted mt-1 max-w-[200px]">
              Channel sources from Meta Ads, WhatsApp, and Web Forms will display once leads are received.
            </p>
          </div>
        ) : (
          <div className="relative w-full h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="rounded-xl bg-white border border-app-border p-2.5 shadow-[0_1px_2px_rgba(23,23,23,0.04)] text-xs space-y-1">
                        <div className="flex items-center gap-1.5 font-semibold text-ink">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span>{item.name}</span>
                        </div>
                        <p className="text-ink-muted">
                          Leads: <strong className="text-ink tabular-nums">{item.leads}</strong> ({item.percentage}%)
                        </p>
                      </div>
                    );
                  }}
                />
                <Pie animationDuration={300} animationEasing="ease-out" isAnimationActive={!prefersReducedMotion()}
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="leads"
                  strokeWidth={0}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Metric Inside Center Hole */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold tracking-tight text-ink tabular-nums leading-none">
                {totalLeads}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted mt-1">
                Total Leads
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Legend Grid Below */}
      {hasData && (
        <div className="pt-4 border-t border-app-border grid grid-cols-2 gap-2 text-xs">
          {chartData.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-1.5 rounded-lg bg-app-surface-muted">
              <div className="flex items-center gap-1.5 min-w-0 pr-1">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="font-medium text-ink truncate capitalize">
                  {item.name.toLowerCase()}
                </span>
              </div>
              <span className="font-semibold text-ink-muted tabular-nums shrink-0">
                {item.percentage}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

