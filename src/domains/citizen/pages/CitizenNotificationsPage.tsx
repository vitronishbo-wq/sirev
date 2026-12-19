import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenNotificationsPage: React.FC = () => {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['citizen', 'notifications'],
    queryFn: citizenRepository.listNotifications,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Notificações e Alertas"
        subtitle="Histórico de avisos, renovações de receitas e agendamentos"
      />

      <div className="space-y-3 max-w-2xl">
        {isLoading ? (
          <SkeletonBlock className="h-24 w-full" />
        ) : (
          (notifications ?? []).map((n) => (
            <Card key={n.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-500 shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Recebido em {n.timestamp}</div>
                </div>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
