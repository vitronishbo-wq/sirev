import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenNotificationsPage: React.FC = () => {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['citizen', 'notifications'],
    queryFn: citizenRepository.listNotifications,
  });

  return (
    <div className="space-y-5 pb-4 animate-in fade-in">
      <PageHeader
        title="Notificações"
        subtitle="Avisos de receitas, exames e consultas"
        actions={
          <StatusBadge variant="info" dot={false}>
            Dados Demo
          </StatusBadge>
        }
      />

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-2.5">
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-12 w-full" />
          </div>
        ) : !notifications || notifications.length === 0 ? (
          <div className="p-6 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
            Sem notificações neste momento.
          </div>
        ) : (
          <ul className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
            {notifications.map((n) => (
              <li
                key={n.id}
                className="p-4 sm:px-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      n.category === 'SUCCESS'
                        ? 'bg-emerald-500'
                        : n.category === 'WARNING'
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                    }`}
                  />
                  <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                    {n.title}
                  </span>
                </div>
                <span className="text-[11px] tabular-nums text-slate-500 shrink-0">
                  {n.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};
