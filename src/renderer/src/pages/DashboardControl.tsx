import { Dashboard } from './Dashboard';

import { useDashboardLogic } from '@/hooks/useDashboardLogic';
import { LoadingScreen } from '@/shared/ui';

export function DashboardControl() {
  const { tabs, loading, onStartTest } = useDashboardLogic();

  return (
    <>
      <LoadingScreen open={loading} />
      <Dashboard
        tabs={tabs}
        onStartAttempt={onStartTest}
        onOpenTab={onStartTest}
      />
    </>
  );
}
