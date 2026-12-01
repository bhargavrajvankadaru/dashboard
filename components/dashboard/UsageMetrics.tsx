import { Card, Col, Row, Statistic, Typography } from 'antd';
import type { UsageSummary } from '../../lib/usageTypes';
import { dollars, integer, latency } from './usageFormat';

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 });
const format = (value: number | null | undefined, formatter: Intl.NumberFormat) => value == null ? '—' : formatter.format(value);

export function UsageMetrics({ summary, loading }: { summary?: UsageSummary | null; loading: boolean }) {
  const metrics = [
    ['Total requests', format(summary?.requests, integer), 'Requests across matching records'],
    ['Error rate', format(summary?.errorRate, percent), summary ? `${integer.format(summary.errors)} errors` : 'Errors per request'],
    ['Mean reported p95', latency(summary?.meanReportedP95Ms), 'Average of available row p95 values'],
    ['Net cost', format(summary?.costUsd, dollars), 'USD, including credits'],
  ];

  return (
    <section aria-label="Usage metrics" aria-busy={loading}>
      <Row gutter={[16, 12]}>
        {metrics.map(([name, value, detail]) => (
          <Col xs={12} lg={6} key={name}>
            <Card size="small" style={{ height: '100%' }}>
              <Statistic title={name} value={value} />
              <Typography.Text type="secondary">{detail}</Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>
    </section>
  );
}
