import { Flex, Layout, Typography } from 'antd';
import type { UsageOptions } from '../../lib/usageTypes';

const calendar = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const day = (date: string) => calendar.format(new Date(date));

export function DashboardHeader() {
  return (
    <Layout.Header style={{ display: 'flex', alignItems: 'center', lineHeight: 'normal' }}>
      <Flex align="center" gap="small">
        <img src="/favicon.ico" width={26} height={26} alt="" />
        <Typography.Text strong style={{ color: '#fff' }}>Dashboard</Typography.Text>
      </Flex>
    </Layout.Header>
  );
}

export function DashboardIntro({ options }: { options?: UsageOptions }) {
  return (
    <Flex align="end" justify="space-between" wrap gap="small">
      <div>
        <Typography.Title level={1} style={{ marginBlock: 0 }}>Service usage</Typography.Title>
        <Typography.Text type="secondary">Monitor request volume, reliability, latency, and cost.</Typography.Text>
      </div>
      {options?.firstDate && options.lastDate && <Typography.Text type="secondary">Dataset · {day(options.firstDate)}–{day(options.lastDate)}, {options.lastDate.slice(0, 4)}</Typography.Text>}
    </Flex>
  );
}
