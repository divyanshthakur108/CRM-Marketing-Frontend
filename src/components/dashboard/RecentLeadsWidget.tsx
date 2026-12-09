import { Link } from 'react-router-dom';
import { Users, ArrowRight, Phone } from 'lucide-react';
import { BackendLead } from '../../hooks/useLeads';
import { formatDisplayDate } from '../../lib/formatters';

export interface RecentLeadsWidgetProps {
  leads?: BackendLead[];
  isLoading: boolean;
}

const STAGE_STYLES: Record<string, { bg: string; text: string }> = {
  New: { bg: 'bg-emerald-50', text: 'text-emerald-700' },
  Contacted: { bg: 'bg-blue-50', text: 'text-blue-700' },
  Qualified: { bg: 'bg-purple-50', text: 'text-purple-700' },
  'Visit scheduled': { bg: 'bg-amber-50', text: 'text-amber-700' },
  'Visit done': { bg: 'bg-cyan-50', text: 'text-cyan-700' },
  Negotiation: { bg: 'bg-emerald-100', text: 'text-emerald-800' },
  'Won/Lost': { bg: 'bg-app-surface-muted', text: 'text-slate-700' },
};

export function RecentLeadsWidget({ leads = [], isLoading }: RecentLeadsWidgetProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] space-y-4">
        <div className="h-6 w-40 bg-app-surface-muted rounded-md animate-pulse" />
        <div className="space-y-3">
          <div className="h-12 w-full bg-app-surface-muted rounded-xl animate-pulse" />
          <div className="h-12 w-full bg-app-surface-muted rounded-xl animate-pulse" />
          <div className="h-12 w-full bg-app-surface-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const recentList = leads.slice(0, 5);

  return (
    <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-app-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">Recent Inbound Leads</h2>
            <Users className="w-4 h-4 text-feedback-success" />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Latest customer inquiries across active campaigns
          </p>
        </div>
        <Link
          to="/leads"
          className="text-xs font-semibold text-feedback-success hover:text-feedback-success inline-flex items-center gap-1 transition-colors"
        >
          <span>All Leads CRM</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Table Content */}
      <div className="pt-2 overflow-x-auto">
        {recentList.length === 0 ? (
          <div className="h-44 flex flex-col items-center justify-center text-center p-4">
            <Users className="w-8 h-8 text-ink-subtle mb-2" />
            <p className="text-sm font-semibold text-ink">No Inbound Leads Yet</p>
            <p className="text-xs text-ink-muted mt-1 max-w-xs">
              Inquiries from Meta ad campaigns, web forms, and WhatsApp bots will display here.
            </p>
            <Link
              to="/leads"
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-primary text-white hover:bg-zinc-700 shadow-xs transition-colors"
            >
              <span>Add First Lead</span>
            </Link>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-app-border text-ink-muted">
                <th className="py-3 pr-4 font-semibold uppercase text-[10px] tracking-wider">Buyer Lead</th>
                <th className="py-3 px-3 font-semibold uppercase text-[10px] tracking-wider hidden sm:table-cell">Project</th>
                <th className="py-3 px-3 font-semibold uppercase text-[10px] tracking-wider hidden md:table-cell">Source</th>
                <th className="py-3 px-3 font-semibold uppercase text-[10px] tracking-wider">Stage</th>
                <th className="py-3 pl-3 font-semibold uppercase text-[10px] tracking-wider text-right">Captured</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border">
              {recentList.map((lead) => {
                const stageStyle = STAGE_STYLES[lead.stage || 'New'] || STAGE_STYLES.New;
                const initials = lead.name
                  ? lead.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : 'L';

                return (
                  <tr key={lead._id} className="hover:bg-app-surface-muted transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-feedback-success-soft text-feedback-success font-bold text-xs flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-ink truncate max-w-[130px] sm:max-w-none">
                            {lead.name}
                          </p>
                          <p className="text-[11px] text-ink-muted flex items-center gap-1 tabular-nums">
                            <Phone className="w-2.5 h-2.5 text-ink-subtle" />
                            <span>{lead.phone}</span>
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 hidden sm:table-cell">
                      <span className="text-ink font-medium truncate max-w-[140px] inline-block">
                        {lead.projectName || 'General Inquiry'}
                      </span>
                    </td>

                    <td className="py-3 px-3 hidden md:table-cell">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-app-surface-muted text-slate-700">
                        {lead.source?.replace(/_/g, ' ') || 'DIRECT'}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${stageStyle.bg} ${stageStyle.text}`}
                      >
                        {lead.stage || 'New'}
                      </span>
                    </td>

                    <td className="py-3 pl-3 text-right text-ink-muted tabular-nums whitespace-nowrap">
                      {formatDisplayDate(lead.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
