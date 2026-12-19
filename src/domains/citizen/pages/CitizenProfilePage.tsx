import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield, Phone, Mail, MapPin, Droplets } from 'lucide-react';
import { citizenRepository } from '../../../core/api/repositories';
import { Card, PageHeader, StatusBadge, SkeletonBlock } from '../../../shared/ui/Primitives';

export const CitizenProfilePage: React.FC = () => {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['citizen', 'summary'],
    queryFn: citizenRepository.getSummary,
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      <PageHeader
        title="Meus Dados Pessoais e Clínicos"
        subtitle="Informações de identificação registadas no Sistema Nacional de Saúde"
      />

      <Card className="p-6 space-y-6 max-w-2xl">
        {isLoading ? (
          <div className="space-y-4">
            <SkeletonBlock className="h-16 w-full" />
            <SkeletonBlock className="h-24 w-full" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <img
                src={profile?.avatarUrl}
                alt={profile?.fullName}
                className="w-16 h-16 rounded-2xl object-cover border border-blue-500/40"
              />
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{profile?.fullName}</h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                  NIF / BI: {profile?.nifOrBi}
                </div>
                <div className="mt-2">
                  <StatusBadge variant="info">Utente Verificado MINSA</StatusBadge>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-50 dark:bg-[#192237] p-4 rounded-xl space-y-1 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-500" /> E-mail
                </span>
                <div className="font-bold text-slate-900 dark:text-white">{profile?.email}</div>
              </div>
              <div className="bg-slate-50 dark:bg-[#192237] p-4 rounded-xl space-y-1 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-blue-500" /> Telemóvel
                </span>
                <div className="font-bold text-slate-900 dark:text-white">{profile?.phone}</div>
              </div>
              <div className="bg-slate-50 dark:bg-[#192237] p-4 rounded-xl space-y-1 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" /> Unidade de Referência
                </span>
                <div className="font-bold text-slate-900 dark:text-white">{profile?.referenceFacility}</div>
              </div>
              <div className="bg-slate-50 dark:bg-[#192237] p-4 rounded-xl space-y-1 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-rose-500" /> Grupo Sanguíneo & Segurança
                </span>
                <div className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                  <span>{profile?.bloodType ?? 'O+'}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3 h-3" /> OIDC Ativo
                  </span>
                </div>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};
