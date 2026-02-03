import React from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 text-5xl opacity-50">{icon}</div>
      <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
      <p className="mb-4 max-w-xs text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="rounded-lg bg-cf-orange px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-cf-orange-dark"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
