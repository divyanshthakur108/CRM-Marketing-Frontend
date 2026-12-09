import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { formatDisplayDate } from '../lib/formatters';
import { api } from '../lib/api';
import {
  Check,
  AlertTriangle,
  UserCheck,
  Wallet,
  ShieldCheck,
  Bell,
} from 'lucide-react';
import { clickable } from '../lib/a11y';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'RERA_COMPLIANCE' | 'LEAD_INBOUND' | 'BUDGET_ALERT' | 'SYSTEM';
  timestamp: string;
  read: boolean;
  link?: string;
}

// Same query key as the bell and sidebar badge in AppShell, so one list feeds all three and they stay in step.
const NOTIFICATIONS_KEY = ['notifications'];
const LIVE_REFRESH_MS = 15000;

export function NotificationsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: async () => {
      try {
        const res = await api.get<{ success: boolean; data: NotificationItem[] }>('/notifications');
        return res.data?.data ?? [];
      } catch {
        return [] as NotificationItem[];
      }
    },
    // live: new alerts appear without a reload, and again when the tab is focused
    refetchInterval: LIVE_REFRESH_MS,
    refetchOnWindowFocus: true,
  });

  const unread = notifications.filter((n) => !n.read).length;

  /** Update the shared list at once (bell and sidebar badge follow), then save; undo it if saving fails. */
  const optimistic = async (change: (list: NotificationItem[]) => NotificationItem[]) => {
    await queryClient.cancelQueries({ queryKey: NOTIFICATIONS_KEY });
    const before = queryClient.getQueryData<NotificationItem[]>(NOTIFICATIONS_KEY);
    queryClient.setQueryData<NotificationItem[]>(NOTIFICATIONS_KEY, (list = []) => change(list));
    return before;
  };
  const rollback = (before?: NotificationItem[]) => {
    if (before) queryClient.setQueryData(NOTIFICATIONS_KEY, before);
    toast({ title: 'Could not save', message: 'Please try again.', type: 'error' });
  };

  const markAll = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onMutate: () => optimistic((list) => list.map((n) => ({ ...n, read: true }))),
    onError: (_e, _v, before) => rollback(before),
    onSuccess: () => toast({ title: 'All caught up', message: 'All notifications marked as read.', type: 'info' }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  });

  const toggle = useMutation({
    mutationFn: (id: string) => api.patch(`/notifications/${id}/toggle`),
    onMutate: (id) => optimistic((list) => list.map((n) => (n.id === id ? { ...n, read: !n.read } : n))),
    onError: (_e, _v, before) => rollback(before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY }),
  });

  const handleMarkAllRead = () => markAll.mutate();
  const handleToggleRead = (id: string) => toggle.mutate(id);

  const getCategoryIcon = (cat: NotificationItem['category']) => {
    switch (cat) {
      case 'RERA_COMPLIANCE':
        return <ShieldCheck className="w-4 h-4 text-[#0A0A0A]" />;
      case 'LEAD_INBOUND':
        return <UserCheck className="w-4 h-4 text-[#15803D]" />;
      case 'BUDGET_ALERT':
        return <Wallet className="w-4 h-4 text-[#B45309]" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-[#737373]" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Notifications & alerts"
        description={
          unread > 0
            ? `${unread} unread. Alerts for approvals, buyer leads and budget limits.`
            : 'All caught up. Alerts for approvals, buyer leads and budget limits.'
        }
        actions={
          unread > 0 ? (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleMarkAllRead}
              disabled={markAll.isPending}
              leftIcon={<Check className="w-3.5 h-3.5" />}
            >
              Mark all read
            </Button>
          ) : undefined
        }
      />

      {/* Notifications Feed */}
      {isLoading ? (
        <div className="space-y-3">
          <div className="h-16 bg-white border border-[#E5E5E5] rounded-[10px] animate-pulse" />
          <div className="h-16 bg-white border border-[#E5E5E5] rounded-[10px] animate-pulse" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-10 h-10 text-[#737373]" />}
          title="No notifications yet"
          description="Your workspace has no active notifications or pending alerts at this time."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <div
              key={item.id}
              {...clickable(() => handleToggleRead(item.id))}
              className={`p-4 rounded-[10px] border transition-all cursor-pointer bg-white flex items-start justify-between gap-4 ${
                !item.read
                  ? 'border-[#E5E5E5] border-l-[3px] border-l-[#10B981] shadow-card'
                  : 'border-[#E5E5E5] hover:border-[#A3A3A3] opacity-80'
              }`}
            >
              <div className="flex items-start space-x-3.5">
                <div className="p-2.5 bg-[#F5F5F5] rounded-[8px] mt-0.5">
                  {getCategoryIcon(item.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="text-[14px] font-semibold text-[#0A0A0A]">{item.title}</h3>
                    <StatusBadge
                      status="ACTIVE"
                      label={item.category.replace('_', ' ')}
                    />
                    {!item.read && (
                      <span className="w-2 h-2 bg-[#10B981] inline-block rounded-full" aria-label="Unread" />
                    )}
                  </div>

                  <p className="text-[14px] text-[#525252]">{item.message}</p>
                  <span className="text-[12px] text-[#737373] block tabular-nums">
                    {formatDisplayDate(item.timestamp)}
                  </span>
                  {item.link && (
                    <Link
                      to={item.link}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[13px] font-medium text-[#047857] hover:underline"
                    >
                      Open
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
