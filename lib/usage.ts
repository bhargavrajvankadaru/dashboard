import records from '../data/service-usage.json';
import type { UsageOptions, UsageRecord, UsageResponse } from './usageTypes';

const normalize = (value: string) => value.trim().toLowerCase();
const uniqueRows = new Map<string, UsageRecord>();

for (const record of records) {
  const row = { ...record, service: normalize(record.service), region: normalize(record.region) };
  const key = JSON.stringify([row.date, row.service, row.region, row.requests, row.errors, row.p95_ms, row.cost_usd]);
  uniqueRows.set(key, row);
}

const rows = [...uniqueRows.values()];
const dates = rows.map(({ date }) => date).sort();
const options: UsageOptions = {
  services: [...new Set(rows.map(({ service }) => service))].sort(),
  regions: [...new Set(rows.map(({ region }) => region))].sort(),
  firstDate: dates.at(0) ?? null,
  lastDate: dates.at(-1) ?? null,
};

function readDate(value: string | null, key: string) {
  if (!value) return '';
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) ||
      date.toISOString().slice(0, 10) !== value) {
    throw new RangeError(`${key} must be a valid date in YYYY-MM-DD format.`);
  }
  return value;
}

function readPositiveInteger(params: URLSearchParams, key: string, fallback: number, max = Number.MAX_SAFE_INTEGER) {
  const value = params.get(key);
  if (value === null) return fallback;
  const number = Number(value);
  if (!/^[0-9]+$/.test(value) || !Number.isSafeInteger(number) || number < 1 || number > max) {
    throw new RangeError(`${key} must be an integer between 1 and ${max}.`);
  }
  return number;
}

export function getUsage(params: URLSearchParams): UsageResponse {
  const page = readPositiveInteger(params, 'page', 1);
  const pageSize = readPositiveInteger(params, 'pageSize', 10, 100);
  const service = normalize(params.get('service') ?? '');
  const region = normalize(params.get('region') ?? '');
  const from = readDate(params.get('from'), 'from');
  const to = readDate(params.get('to'), 'to');
  if (from && to && from > to) throw new RangeError('Start date must be on or before end date.');

  const data = rows.filter((row) =>
    (!service || row.service === service) && (!region || row.region === region) &&
    (!from || row.date >= from) && (!to || row.date <= to)
  ).sort((a, b) => b.date.localeCompare(a.date) ||
    a.service.localeCompare(b.service) || a.region.localeCompare(b.region));

  let requests = 0;
  let errors = 0;
  let costCents = 0;
  let latencyTotal = 0;
  let latencyCount = 0;
  const daily = new Map<string, number>();
  for (const row of data) {
    requests += row.requests;
    errors += row.errors;
    costCents += Math.round(row.cost_usd * 100);
    if (row.p95_ms !== null) {
      latencyTotal += row.p95_ms;
      latencyCount++;
    }
    daily.set(row.date, (daily.get(row.date) ?? 0) + row.requests);
  }

  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const start = page <= totalPages ? (page - 1) * pageSize : totalItems;

  return {
    data: data.slice(start, start + pageSize),
    pagination: { page, pageSize, totalItems, totalPages },
    options,
    summary: {
      requests,
      errors,
      errorRate: requests ? errors / requests : null,
      costUsd: costCents / 100,
      meanReportedP95Ms: latencyCount ? latencyTotal / latencyCount : null,
    },
    daily: [...daily].reverse().map(([date, requests]) => ({ date, requests })),
  };
}
