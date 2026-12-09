import { Link } from 'react-router-dom';
import { Wallet, ArrowRight, Layers } from 'lucide-react';
import { NormalizedBudget, FrontendProjectAllocation } from '../../hooks/useBudget';
import { formatCurrency } from '../../lib/formatters';

export interface BudgetPacingWidgetProps {
  budgetData?: NormalizedBudget;
  totalSpent: number;
  isLoading: boolean;
  isError?: boolean;
}

export function BudgetPacingWidget({
  budgetData,
  totalSpent,
  isLoading,
  isError = false,
}: BudgetPacingWidgetProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] space-y-4">
        <div className="h-6 w-36 bg-app-surface-muted rounded-md animate-pulse" />
        <div className="h-8 w-full bg-app-surface-muted rounded-xl animate-pulse" />
        <div className="h-24 w-full bg-app-surface-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] flex flex-col justify-between">
        <div className="pb-4 border-b border-app-border">
          <h2 className="text-base font-bold text-ink">Budget Pacing</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Budget telemetry restricted or unavailable.
          </p>
        </div>
        <div className="p-6 rounded-xl bg-app-surface-muted border border-app-border text-center my-4">
          <p className="text-xs text-ink-muted">
            Budget telemetry restricted or currently unavailable for this role.
          </p>
        </div>
      </div>
    );
  }

  const totalCap = budgetData?.overallCap || 0;
  const remainingBudget = Math.max(0, totalCap - totalSpent);
  const pacingPercentage = totalCap > 0 ? Math.min(100, Math.round((totalSpent / totalCap) * 100)) : 0;

  const getStatusBadge = () => {
    if (totalCap === 0) {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-app-surface-muted text-slate-700">
          Not Configured
        </span>
      );
    }
    if (totalSpent > totalCap) {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
          Exceeded Cap
        </span>
      );
    }
    if (pacingPercentage > 90) {
      return (
        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
          Near Cap ({pacingPercentage}%)
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
        On Track ({pacingPercentage}%)
      </span>
    );
  };

  return (
    <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-app-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">Monthly Budget Pacing</h2>
            <Wallet className="w-4 h-4 text-[#171717]" />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Ad spend deployment against overall cap
          </p>
        </div>
        <Link
          to="/budget"
          className="text-xs font-semibold text-feedback-success hover:text-feedback-success inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Budget Manager</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Main Metric & Progress */}
      <div className="pt-4 space-y-4">
        {totalCap === 0 ? (
          <div className="text-center py-6">
            <div className="w-10 h-10 rounded-xl bg-app-surface-muted text-ink-muted flex items-center justify-center mx-auto mb-2 border border-app-border">
              <Layers className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-semibold text-ink">No Active Monthly Budget</h4>
            <p className="text-xs text-ink-muted mt-1 max-w-xs mx-auto">
              Configure your monthly paid advertising budget and project allocations.
            </p>
            <Link
              to="/budget"
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-primary text-white hover:bg-zinc-700 shadow-xs transition-colors"
            >
              <span>Set Monthly Cap</span>
            </Link>
          </div>
        ) : (
          <>
            <div>
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold tracking-tight text-ink tabular-nums">
                    {formatCurrency(totalSpent)}
                  </span>
                  <span className="text-xs text-ink-muted ml-2">
                    of {formatCurrency(totalCap)} monthly cap
                  </span>
                </div>
                {getStatusBadge()}
              </div>

              {/* Progress Bar */}
              <div
                role="progressbar"
                aria-valuenow={pacingPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-2.5 bg-app-surface-muted rounded-full overflow-hidden mt-3"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#10B981] to-[#059669] rounded-full transition-all duration-300"
                  style={{ width: `${pacingPercentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-ink-muted mt-2 tabular-nums">
                <span className="font-medium text-ink">{pacingPercentage}% Deployed</span>
                <span>{formatCurrency(remainingBudget)} Available</span>
              </div>
            </div>

            {/* Project Allocations Breakdown */}
            <div className="pt-3 border-t border-app-border space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Project Allocations
              </p>

              {budgetData?.allocations && budgetData.allocations.length > 0 ? (
                <div className="space-y-2">
                  {budgetData.allocations.slice(0, 3).map((alloc: FrontendProjectAllocation) => {
                    const pct = totalCap > 0 ? Math.round((alloc.allocatedAmount / totalCap) * 100) : 0;
                    return (
                      <div key={alloc.projectId} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-ink font-medium truncate max-w-[180px]">
                            {alloc.projectName}
                          </span>
                          <span className="font-bold text-ink tabular-nums">
                            {formatCurrency(alloc.allocatedAmount)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-app-surface-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#10B981]/70 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  No project-specific allocations configured.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
