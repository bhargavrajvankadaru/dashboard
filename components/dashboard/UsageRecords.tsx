import { Card, Flex, Pagination, Table, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import type { UsagePagination, UsageRecord } from '../../lib/usageTypes';
import { dollars, integer, latency } from './usageFormat';

type TableRow = UsageRecord & { key: number };

const columns: TableColumnsType<TableRow> = [
  { title: 'Date', dataIndex: 'date' },
  { title: 'Service', dataIndex: 'service', render: (value) => <Typography.Text strong>{value}</Typography.Text> },
  { title: 'Region', dataIndex: 'region' },
  { title: 'Requests', dataIndex: 'requests', align: 'right', render: (value) => integer.format(value) },
  { title: 'Errors', dataIndex: 'errors', align: 'right', render: (value) => integer.format(value) },
  { title: 'p95 latency', dataIndex: 'p95_ms', align: 'right', render: latency },
  { title: 'Cost (USD)', dataIndex: 'cost_usd', align: 'right', render: (value) => dollars.format(value) },
];

export function UsageRecords({ records, pagination, pageSize, loading, error, onPageChange }: {
  records?: UsageRecord[];
  pagination?: UsagePagination;
  pageSize: number;
  loading: boolean;
  error: string;
  onPageChange: (page: number) => void;
}) {
  const { page = 1, totalItems = 0 } = pagination ?? {};
  const rows = error ? [] : (records ?? []).map((record, index) => ({
    ...record,
    key: (page - 1) * pageSize + index,
  }));

  return (
    <Card
      title={<Typography.Title level={2} style={{ margin: 0, fontSize: 18 }}>Usage records</Typography.Title>}
      extra={<Typography.Text type="secondary" aria-live="polite">{loading ? 'Loading…' : error ? 'Unavailable' : `${integer.format(totalItems)} records`}</Typography.Text>}
    >
      <Flex vertical gap="middle">
        <Table<TableRow>
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={false}
          scroll={{ x: 700 }}
          locale={{ emptyText: loading ? 'Loading usage records…' : error ? 'Usage records unavailable.' : 'No records match these filters.' }}
        />
        {!error && totalItems > 0 && (
          <Pagination
            current={page}
            pageSize={pageSize}
            total={totalItems}
            onChange={onPageChange}
            disabled={loading}
            showSizeChanger={false}
            showTotal={(total, [start, end]) => `${start}–${end} of ${integer.format(total)}`}
            align="end"
          />
        )}
      </Flex>
    </Card>
  );
}
