import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readUsageResponse } from '../lib/readUsageResponse';

test('reports the HTTP status when the service usage API returns an empty error response', async () => {
  await assert.rejects(
    readUsageResponse(new Response(null, { status: 500 })),
    { message: 'Could not retrieve usage data (HTTP 500).' },
  );
});

test('reports an invalid response when a successful request returns unusable data', async () => {
  for (const body of [null, '{"data":', '{"data":null}']) {
    await assert.rejects(
      readUsageResponse(new Response(body)),
      { message: 'The service usage API returned an empty or invalid response.' },
    );
  }
});

test('preserves validation messages returned by the service usage API', async () => {
  const response = Response.json({ error: 'Start date must be on or before end date.' }, { status: 400 });
  await assert.rejects(readUsageResponse(response), { message: 'Start date must be on or before end date.' });
});
