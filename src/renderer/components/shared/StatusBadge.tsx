import React from 'react';

type Status = 'success' | 'warning' | 'error' | 'building' | 'idle';

interface StatusBadgeProps {
  status: Status;
  label?: string;
  pulse?: boolean;
}

const statusConfig: Record<Status, { bg: string; text: string; defaultLabel: string }> = {
  success: {
    bg: 'bg-status-success/20',
    text: 'text-status-success',
    defaultLabel: 'Active',
  },
  warning: {
    bg: 'bg-status-warning/20',
    text: 'text-status-warning',
    defaultLabel: 'Warning',
  },
  error: {
    bg: 'bg-status-error/20',
    text: 'text-status-error',
    defaultLabel: 'Error',
  },
  building: {
    bg: 'bg-status-info/20',
    text: 'text-status-info',
    defaultLabel: 'Building',
  },
  idle: {
    bg: 'bg-gray-500/20',
    text: 'text-gray-500',
    defaultLabel: 'Idle',
  },
};

function StatusBadge({ status, label, pulse = false }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-medium ${config.bg} ${config.text}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full bg-current ${
          pulse ? 'animate-pulse' : ''
        }`}
      />
      {label || config.defaultLabel}
    </span>
  );
}

export default StatusBadge;
