import records from '../data/service-usage.json';

const normalize = (value) => value.trim().toLowerCase();
const rows = records.map((row) => ({ ...row, service: normalize(row.service) }));
const dates = rows.map(({ date }) => date).sort();
const options = {
  services: [...new Set(rows.map(({ service }) => service))].sort(),
  regions: [...new Set(rows.map(({ region }) => region))].sort(),
  firstDate: dates.at(0),
  lastDate: dates.at(-1),
};

function readDate(value, key) {
  if (!value) return '';
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) ||
      date.toISOString().slice(0, 10) !== value) {
    throw new RangeError(`${key} must be a valid date in YYYY-MM-DD format.`);
  }
  return value;
}

export function getUsage(params) {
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
  const daily = new Map();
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

  return {
    data,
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
