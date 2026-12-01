import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { readUsageResponse } from '../lib/readUsageResponse';

test('service usage filters records before paginating and aggregates all matches', { timeout: 10000 }, async (t) => {
  const server = spawn(process.execPath, [
    'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '0',
  ], { stdio: ['ignore', 'pipe', 'inherit'], signal: t.signal });
  const closed = once(server, 'close').then(([code]) => code);
  t.after(async () => {
    server.kill();
    await closed;
  });

  let output = '';
  const origin = await Promise.race([
    (async () => {
      for await (const chunk of server.stdout) {
        output += chunk.toString();
        const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url) return url;
      }
    })(),
    closed.then(() => { throw new Error(`Next.js exited before starting. ${output}`); }),
  ]);
  assert.ok(origin, `Next.js did not report a local URL. ${output}`);

  async function request(page: string, filters: Record<string, string> = {}) {
    const params = new URLSearchParams({
      service: 'PAYMENTS-API',
      region: 'ap-south-1',
      from: '2026-10-17',
      to: '2026-10-19',
      pageSize: '2',
      page,
      ...filters,
    });
    const response = await fetch(`${origin}/api/service-usage?${params}`, { signal: t.signal });
    assert.equal(response.status, 200);
    return readUsageResponse(response);
  }

  const first = await request('1');
  const second = await request('2');

  assert.deepEqual(first.pagination, { page: 1, pageSize: 2, totalItems: 4, totalPages: 2 });
  assert.deepEqual(second.pagination, { ...first.pagination, page: 2 });
  assert.deepEqual(
    [...first.data, ...second.data].map(({ date, service, region, requests }) => [date, service, region, requests]),
    [
      ['2026-10-19', 'payments-api', 'ap-south-1', 95398],
      ['2026-10-19', 'payments-api', 'ap-south-1', 588035],
      ['2026-10-18', 'payments-api', 'ap-south-1', 53763],
      ['2026-10-17', 'payments-api', 'ap-south-1', 55936],
    ],
  );
  assert.deepEqual(first.summary, {
    requests: 793132,
    errors: 1596,
    errorRate: 1596 / 793132,
    costUsd: 352.24,
    meanReportedP95Ms: 148.5,
  });
  assert.deepEqual(second.summary, first.summary);

  await t.test('removes repeated payments records before calculating totals', async () => {
    const result = await request('1', { from: '2026-10-12', to: '2026-10-12' });
    assert.equal(result.pagination.totalItems, 1);
    assert.equal(result.data.length, 1);
    assert.equal(result.summary.requests, 92895);
    assert.equal(result.summary.costUsd, 92.04);
  });

  await t.test('keeps records with missing latency and omits them from the latency average', async () => {
    const result = await request('1', { service: 'auth-api', from: '2026-10-14', to: '2026-10-15' });
    assert.deepEqual(result.data.map((row) => row.p95_ms), [null, 92]);
    assert.equal(result.summary.requests, 371765);
    assert.equal(result.summary.meanReportedP95Ms, 92);
  });

  await t.test('includes credits in net cost', async () => {
    const result = await request('1', {
      service: 'search', region: 'ap-southeast-1', from: '2026-10-09', to: '2026-10-09',
    });
    assert.equal(result.summary.costUsd, -130.28);
  });
});
