export type UsageRecord = {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
};

export type UsageFilters = Partial<Record<'service' | 'region' | 'from' | 'to', string>>;

export type UsageOptions = {
  services: string[];
  regions: string[];
  firstDate: string | null;
  lastDate: string | null;
};

export type UsagePagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type UsageSummary = {
  requests: number;
  errors: number;
  errorRate: number | null;
  costUsd: number;
  meanReportedP95Ms: number | null;
};

export type UsageResponse = {
  data: UsageRecord[];
  options: UsageOptions;
  pagination: UsagePagination;
  summary: UsageSummary;
  daily: Pick<UsageRecord, 'date' | 'requests'>[];
};
