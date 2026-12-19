import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => (
  <div
    className={cn(
      'bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/[0.08] rounded-2xl shadow-xs dark:shadow-none transition-colors',
      className
    )}
    {...props}
  >
    {children}
  </div>
);

export const StatusBadge: React.FC<{
  variant?: 'success' | 'warning' | 'info' | 'neutral' | 'danger';
  dot?: boolean;
  children: React.ReactNode;
}> = ({ variant = 'neutral', dot = true, children }) => {
  const styles = {
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
    info: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20',
    danger: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20',
    neutral: 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 border-slate-200/80 dark:border-white/[0.08]',
  };
  const dotColors = {
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    info: 'bg-blue-500',
    danger: 'bg-rose-500',
    neutral: 'bg-slate-400',
  };
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border', styles[variant])}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColors[variant])} />}
      <span>{children}</span>
    </span>
  );
};

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/70', className)} />
);

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  breadcrumb?: string[];
  actions?: React.ReactNode;
}> = ({ title, subtitle, breadcrumb, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
    <div className="space-y-1">
      {breadcrumb && breadcrumb.length > 0 && (
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
          {breadcrumb.map((item, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span>&gt;</span>}
              <span className={idx === breadcrumb.length - 1 ? 'text-blue-600 dark:text-blue-400 font-medium' : ''}>
                {item}
              </span>
            </React.Fragment>
          ))}
        </div>
      )}
      <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-white tracking-tight">{title}</h1>
      {subtitle && <p className="text-xs font-normal text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
  </div>
);
