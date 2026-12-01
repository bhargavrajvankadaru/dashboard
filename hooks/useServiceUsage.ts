import { useEffect, useState } from 'react';
import type { UsageFilters, UsageResponse } from '../lib/usageTypes';

export function useServiceUsage(pageSize: number) {
  const [query, setQuery] = useState({ params: '', page: 1 });
  const [result, setResult] = useState<UsageResponse | null>(null);
  const [status, setStatus] = useState({ loading: true, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const params = new URLSearchParams(query.params);
        params.set('page', String(query.page));
        params.set('pageSize', String(pageSize));
        const response = await fetch(`/api/service-usage?${params}`, { signal: controller.signal });
        const payload: UsageResponse | { error: string } = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok || 'error' in payload) {
          throw new Error('error' in payload ? payload.error : 'Could not retrieve usage data.');
        }
        setResult(payload);
        setStatus({ loading: false, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) {
          setStatus({ loading: false, error: error instanceof Error ? error.message : 'Could not retrieve usage data.' });
        }
      }
    }
    load();
    return () => controller.abort();
  }, [query, pageSize]);

  function apply(filters: UsageFilters) {
    const params = new URLSearchParams(Object.entries(filters).filter((entry): entry is [string, string] => Boolean(entry[1])));
    setStatus({ loading: true, error: '' });
    setQuery({ params: params.toString(), page: 1 });
  }

  function goToPage(nextPage: number) {
    setStatus({ loading: true, error: '' });
    setQuery((previous) => ({ ...previous, page: nextPage }));
  }

  return { result, status, apply, goToPage };
}
