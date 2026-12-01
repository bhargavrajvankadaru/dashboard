import type { UsageResponse } from './usageTypes';

export async function readUsageResponse(response: Response): Promise<UsageResponse> {
  const payload: UsageResponse | { error: string } | null = await response.json().catch(() => null);
  if (payload && typeof payload === 'object' && 'error' in payload && typeof payload.error === 'string') {
    throw new Error(payload.error);
  }
  if (!response.ok) {
    throw new Error(`Could not retrieve usage data (HTTP ${response.status}).`);
  }
  if (!payload || typeof payload !== 'object' || !('data' in payload) || !Array.isArray(payload.data)) {
    throw new Error('The service usage API returned an empty or invalid response.');
  }
  return payload;
}
