import { Button, Card, Col, DatePicker, Flex, Form, Row, Select } from 'antd';
import type { DatePickerProps } from 'antd';
import type { UsageFilters as Filters, UsageOptions } from '../../lib/usageTypes';

const dateFormat = 'YYYY-MM-DD';
const selectOptions = (values: string[] = []) => values.map((value) => ({ label: value, value }));

type FilterDate = Exclude<DatePickerProps['value'], unknown[]>;

type FilterFields = {
  service?: string;
  region?: string;
  from?: FilterDate;
  to?: FilterDate;
};

type Props = {
  options?: UsageOptions;
  loading: boolean;
  onApply: (filters: Filters) => void;
};

export function UsageFilters({ options, loading, onApply }: Props) {
  const [form] = Form.useForm<FilterFields>();

  function applyFilters({ service, region, from, to }: FilterFields) {
    onApply({ service, region, from: from?.format(dateFormat), to: to?.format(dateFormat) });
  }

  function resetFilters() {
    form.resetFields();
    onApply({});
  }

  return (
    <Card>
      <Form form={form} layout="vertical" disabled={loading} onFinish={applyFilters}>
        <Row gutter={[16, 12]} align="bottom">
          <Col xs={12} md={6} xl={4}>
            <Form.Item label="Service" name="service" style={{ marginBottom: 0 }}>
              <Select allowClear placeholder="All services" options={selectOptions(options?.services)} />
            </Form.Item>
          </Col>
          <Col xs={12} md={6} xl={4}>
            <Form.Item label="Region" name="region" style={{ marginBottom: 0 }}>
              <Select allowClear placeholder="All regions" options={selectOptions(options?.regions)} />
            </Form.Item>
          </Col>
          <Col xs={12} md={6} xl={4}>
            <Form.Item label="Start date" name="from" style={{ marginBottom: 0 }}>
              <DatePicker format={dateFormat} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={12} md={6} xl={4}>
            <Form.Item label="End date" name="to" style={{ marginBottom: 0 }}>
              <DatePicker format={dateFormat} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col>
            <Flex gap="small">
              <Button type="primary" htmlType="submit">Apply filters</Button>
              <Button onClick={resetFilters}>Reset</Button>
            </Flex>
          </Col>
        </Row>
      </Form>
    </Card>
  );
}
