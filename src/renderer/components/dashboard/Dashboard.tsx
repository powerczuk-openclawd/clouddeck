import React from 'react';
import { useCloudflare } from '../../hooks/useCloudflare';
import { useAppStore } from '../../stores/appStore';
import StatusBadge from '../shared/StatusBadge';
import EmptyState from '../shared/EmptyState';

function Dashboard() {
  const { workers, pages, databases } = useCloudflare();
  const setView = useAppStore((state) => state.setView);

  const hasData = workers.length > 0 || pages.length > 0 || databases.length > 0;

  if (!hasData) {
    return (
      <EmptyState
        icon="🌤️"
        title="No Resources Found"
        description="We couldn't find any Workers, Pages, or D1 databases in your account."
        action={{
          label: 'Create on Cloudflare',
          onClick: () => window.api.openExternal('https://dash.cloudflare.com'),
        }}
      />
    );
  }

  const getDeploymentStatus = () => {
    const failedDeployments = pages.filter(
      (p) => p.latest_deployment?.latest_stage.status === 'failure'
    ).length;
    const buildingDeployments = pages.filter(
      (p) => p.latest_deployment?.latest_stage.status === 'active'
    ).length;
    
    if (failedDeployments > 0) return 'error';
    if (buildingDeployments > 0) return 'building';
    return 'success';
  };

  return (
    <div className="space-y-4 p-4">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          icon="⚡"
          label="Workers"
          value={workers.length}
          onClick={() => setView('workers')}
        />
        <StatCard
          icon="📄"
          label="Pages"
          value={pages.length}
          status={getDeploymentStatus()}
          onClick={() => setView('pages')}
        />
        <StatCard
          icon="🗄️"
          label="D1 Databases"
          value={databases.length}
        />
      </div>

      {/* Recent Workers */}
      {workers.length > 0 && (
        <Section
          title="Workers"
          icon="⚡"
          onViewAll={() => setView('workers')}
        >
          <div className="space-y-2">
            {workers.slice(0, 3).map((worker) => (
              <ResourceCard
                key={worker.id}
                name={worker.name}
                subtitle={`Modified ${formatRelativeTime(worker.modified_on)}`}
                status="success"
                onClick={() =>
                  window.api.openExternal(
                    `https://dash.cloudflare.com/workers/services/view/${worker.name}`
                  )
                }
              />
            ))}
          </div>
        </Section>
      )}

      {/* Recent Pages */}
      {pages.length > 0 && (
        <Section
          title="Pages"
          icon="📄"
          onViewAll={() => setView('pages')}
        >
          <div className="space-y-2">
            {pages.slice(0, 3).map((project) => (
              <ResourceCard
                key={project.id}
                name={project.name}
                subtitle={project.subdomain ? `${project.subdomain}.pages.dev` : 'No subdomain'}
                status={getPageStatus(project)}
                onClick={() =>
                  window.api.openExternal(
                    `https://dash.cloudflare.com/pages/project/${project.name}`
                  )
                }
              />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  status,
  onClick,
}: {
  icon: string;
  label: string;
  value: number;
  status?: 'success' | 'warning' | 'error' | 'building';
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card-hover flex flex-col items-center rounded-lg border border-macos-light-border bg-macos-light-surface p-3 dark:border-macos-dark-border dark:bg-macos-dark-surface"
    >
      <span className="text-xl">{icon}</span>
      <span className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </span>
      <span className="text-2xs text-gray-500 dark:text-gray-400">{label}</span>
      {status && <StatusBadge status={status} pulse={status === 'building'} />}
    </button>
  );
}

function Section({
  title,
  icon,
  onViewAll,
  children,
}: {
  title: string;
  icon: string;
  onViewAll?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-white">
          <span>{icon}</span>
          {title}
        </h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs text-cf-orange hover:underline"
          >
            View all
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function ResourceCard({
  name,
  subtitle,
  status,
  onClick,
}: {
  name: string;
  subtitle: string;
  status: 'success' | 'warning' | 'error' | 'building' | 'idle';
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card-hover flex w-full items-center justify-between rounded-lg border border-macos-light-border bg-macos-light-surface p-3 text-left dark:border-macos-dark-border dark:bg-macos-dark-surface"
    >
      <div>
        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
          {name}
        </h4>
        <p className="text-2xs text-gray-500 dark:text-gray-400">{subtitle}</p>
      </div>
      <StatusBadge status={status} pulse={status === 'building'} />
    </button>
  );
}

function getPageStatus(project: { latest_deployment?: { latest_stage: { status: string } } }) {
  const status = project.latest_deployment?.latest_stage.status;
  switch (status) {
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

function formatRelativeTime(dateString: string): string {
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

export default Dashboard;
