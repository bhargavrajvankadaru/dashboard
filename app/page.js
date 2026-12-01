'use client';

import { Alert, ConfigProvider, Flex, Layout } from 'antd';
import { DashboardHeader, DashboardIntro } from '../components/dashboard/DashboardHeader';
import { UsageFilters } from '../components/dashboard/UsageFilters';
import { UsageMetrics } from '../components/dashboard/UsageMetrics';
import { UsageRecords } from '../components/dashboard/UsageRecords';
import { useServiceUsage } from '../hooks/useServiceUsage';

const pageSize = 10;
const dashboardTheme = { token: { colorPrimary: '#3155d2', borderRadius: 8 } };

export default function Dashboard() {
  const { result, status: { loading, error }, apply, goToPage } = useServiceUsage(pageSize);

  return (
    <ConfigProvider theme={dashboardTheme}>
      <Layout style={{ minHeight: '100vh' }}>
        <DashboardHeader />
        <Layout.Content style={{ width: '100%', maxWidth: 1200, marginInline: 'auto', padding: '28px 16px' }}>
          <Flex vertical gap="middle">
            <DashboardIntro options={result?.options} />
            <UsageFilters options={result?.options} loading={loading} onApply={apply} />
            {error && <Alert type="error" title={error} showIcon />}
            <UsageMetrics summary={error ? null : result?.summary} loading={loading} />
            <UsageRecords
              records={result?.data}
              pagination={result?.pagination}
              pageSize={pageSize}
              loading={loading}
              error={error}
              onPageChange={goToPage}
            />
          </Flex>
        </Layout.Content>
      </Layout>
    </ConfigProvider>
  );
}
