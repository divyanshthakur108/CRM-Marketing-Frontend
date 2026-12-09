import { Link } from 'react-router-dom';
import { CalendarCheck, MapPin, ArrowRight, User, Clock } from 'lucide-react';
import { BackendAppointment } from '../../hooks/useAppointments';
import { FrontendCalendarItem } from '../../hooks/usePlans';
import { formatDisplayDate } from '../../lib/formatters';

export interface AgendaWidgetProps {
  appointments?: BackendAppointment[];
  planItems?: FrontendCalendarItem[];
  isLoading: boolean;
}

export function AgendaWidget({
  appointments = [],
  planItems = [],
  isLoading,
}: AgendaWidgetProps) {
  if (isLoading) {
    return (
      <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] space-y-4">
        <div className="h-6 w-44 bg-app-surface-muted rounded-md animate-pulse" />
        <div className="space-y-3">
          <div className="h-16 w-full bg-app-surface-muted rounded-xl animate-pulse" />
          <div className="h-16 w-full bg-app-surface-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const scheduledVisits = appointments.filter((a) => a.status === 'Scheduled');
  const hasItems = scheduledVisits.length > 0 || planItems.length > 0;

  return (
    <div className="rounded-2xl bg-white border border-app-border p-6 shadow-[0_1px_2px_rgba(23,23,23,0.04)] flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-app-border">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-ink">Site Visits &amp; Agenda</h2>
            <CalendarCheck className="w-4 h-4 text-feedback-success" />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            Confirmed buyer walk-throughs &amp; milestones
          </p>
        </div>
        <Link
          to="/appointments"
          className="text-xs font-semibold text-feedback-success hover:text-feedback-success inline-flex items-center gap-1 transition-colors"
        >
          <span>All Appointments</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Content */}
      <div className="pt-4 flex-1">
        {!hasItems ? (
          <div className="h-44 flex flex-col items-center justify-center text-center p-4">
            <div className="h-10 w-10 rounded-xl bg-app-surface-muted text-ink-muted flex items-center justify-center mb-2">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-ink">No Site Visits Today</p>
            <p className="text-xs text-ink-muted mt-1 max-w-xs">
              Book a walk-through appointment from the Leads CRM or VIP tour requests.
            </p>
            <Link
              to="/appointments"
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-primary text-white hover:bg-zinc-700 shadow-xs transition-colors"
            >
              <span>Schedule Walk-Through</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {scheduledVisits.slice(0, 3).map((visit) => (
              <div
                key={visit._id}
                className="p-3.5 rounded-xl border border-app-border hover:border-slate-300 hover:bg-app-surface-muted transition-all flex items-center justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-ink truncate">
                      {visit.leadName}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700">
                      <Clock className="w-3 h-3 stroke-[2.2]" />
                      <span>{visit.timeSlot || 'Scheduled'}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-ink-muted flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-ink-subtle" />
                      <span className="truncate max-w-[140px]">{visit.projectName}</span>
                    </span>
                    {visit.assignedAgentName && (
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-ink-subtle" />
                        <span>{visit.assignedAgentName}</span>
                      </span>
                    )}
                    {visit.appointmentDate && (
                      <span className="text-ink-subtle tabular-nums">
                        {formatDisplayDate(visit.appointmentDate)}
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to="/appointments"
                  className="shrink-0 text-xs font-semibold text-feedback-success hover:underline"
                >
                  Details
                </Link>
              </div>
            ))}

            {planItems.slice(0, 1).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-app-border hover:border-slate-300 hover:bg-app-surface-muted transition-all flex items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-ink truncate">
                      {item.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700">
                      {item.format}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {item.projectName || 'Marketing Plan Milestone'}
                  </p>
                </div>

                <Link
                  to="/calendar"
                  className="shrink-0 text-xs font-semibold text-feedback-success hover:underline"
                >
                  Calendar
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
