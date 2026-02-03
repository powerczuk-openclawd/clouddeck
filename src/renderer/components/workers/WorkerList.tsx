import React from 'react';
import { useCloudflare } from '../../hooks/useCloudflare';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';

function WorkerList() {
  const { workers, openInBrowser, getWorkerUrl } = useCloudflare();

  if (workers.length === 0) {
    return (
      <EmptyState
        icon="⚡"
        title="No Workers"
        description="You don't have any Cloudflare Workers yet. Create your first Worker to see it here."
        action={{
          label: 'Create Worker',
          onClick: () => openInBrowser('https://dash.cloudflare.com/workers'),
        }}
      />
    );
  }

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          Workers ({workers.length})
        </h2>
      </div>
      <div className="space-y-2">
        {workers.map((worker) => (
          <WorkerCard
            key={worker.id}
            worker={worker}
            onClick={() => openInBrowser(getWorkerUrl(worker.name))}
          />
        ))}
      </div>
    </div>
  );
}

function WorkerCard({
  worker,
  onClick,
}: {
  worker: {
    id: string;
    name: string;
    created_on: string;
    modified_on: string;
  };
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card-hover flex w-full items-center justify-between rounded-lg border border-macos-light-border bg-macos-light-surface p-4 text-left dark:border-macos-dark-border dark:bg-macos-dark-surface"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cf-orange to-cf-orange-dark text-lg">
          ⚡
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {worker.name}
          </h3>
          <div className="flex items-center gap-2 text-2xs text-gray-500 dark:text-gray-400">
            <span>Modified {formatDate(worker.modified_on)}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status="success" label="Active" />
        <span className="text-gray-400 dark:text-gray-500">→</span>
      </div>
    </button>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export default WorkerList;
