import React from 'react';
import { useCloudflare } from '../../hooks/useCloudflare';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';
import type { CloudflarePagesProject } from '@shared/types';

function PagesList() {
  const { pages, openInBrowser, getPagesUrl } = useCloudflare();

  if (pages.length === 0) {
    return (
      <EmptyState
        icon="📄"
        title="No Pages Projects"
        description="You don't have any Cloudflare Pages projects yet. Create your first project to see it here."
        action={{
          label: 'Create Project',
          onClick: () => openInBrowser('https://dash.cloudflare.com/pages'),
        }}
      />
    );
  }

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          Pages Projects ({pages.length})
        </h2>
      </div>
      <div className="space-y-2">
        {pages.map((project) => (
          <PagesCard
            key={project.id}
            project={project}
            onClick={() => openInBrowser(getPagesUrl(project.name))}
          />
        ))}
      </div>
    </div>
  );
}

function PagesCard({
  project,
  onClick,
}: {
  project: CloudflarePagesProject;
  onClick: () => void;
}) {
  const status = getDeploymentStatus(project);
  const deployment = project.latest_deployment;

  return (
    <button
      onClick={onClick}
      className="card-hover flex w-full items-start justify-between rounded-lg border border-macos-light-border bg-macos-light-surface p-4 text-left dark:border-macos-dark-border dark:bg-macos-dark-surface"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-lg">
          📄
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {project.name}
          </h3>
          
          {project.subdomain && (
            <p className="text-2xs text-gray-500 dark:text-gray-400">
              {project.subdomain}.pages.dev
            </p>
          )}

          {deployment && (
            <div className="flex items-center gap-2 text-2xs text-gray-500 dark:text-gray-400">
              {deployment.deployment_trigger.metadata?.branch && (
                <span className="flex items-center gap-1">
                  <span>🌿</span>
                  {deployment.deployment_trigger.metadata.branch}
                </span>
              )}
              {deployment.deployment_trigger.metadata?.commit_hash && (
                <span className="font-mono">
                  {deployment.deployment_trigger.metadata.commit_hash.slice(0, 7)}
                </span>
              )}
            </div>
          )}

          {deployment?.deployment_trigger.metadata?.commit_message && (
            <p className="max-w-xs truncate text-2xs text-gray-400 dark:text-gray-500">
              {deployment.deployment_trigger.metadata.commit_message}
            </p>
          )}
        </div>
      </div>
      
      <div className="flex flex-col items-end gap-1">
        <StatusBadge
          status={status}
          label={getStatusLabel(status)}
          pulse={status === 'building'}
        />
        {deployment && (
          <span className="text-2xs text-gray-400 dark:text-gray-500">
            {formatDate(deployment.created_on)}
          </span>
        )}
      </div>
    </button>
  );
}

function getDeploymentStatus(
  project: CloudflarePagesProject
): 'success' | 'warning' | 'error' | 'building' | 'idle' {
  const stage = project.latest_deployment?.latest_stage;
  if (!stage) return 'idle';

  switch (stage.status) {
    case 'success':
      return 'success';
    case 'failure':
      return 'error';
    case 'active':
      return 'building';
    default:
      return 'idle';
  }
}

function getStatusLabel(
  status: 'success' | 'warning' | 'error' | 'building' | 'idle'
): string {
  switch (status) {
    case 'success':
      return 'Live';
    case 'error':
      return 'Failed';
    case 'building':
      return 'Building';
    default:
      return 'Idle';
  }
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

export default PagesList;
