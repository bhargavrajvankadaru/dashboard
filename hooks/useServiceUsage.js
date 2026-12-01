import { useEffect, useState } from 'react';

export function useServiceUsage(pageSize) {
  const [query, setQuery] = useState({ params: '', page: 1 });
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const params = new URLSearchParams(query.params);
        params.set('page', query.page);
        params.set('pageSize', pageSize);
        const response = await fetch(`/api/service-usage?${params}`, { signal: controller.signal });
        const payload = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) throw new Error(payload.error ?? 'Could not retrieve usage data.');
        setResult(payload);
        setStatus({ loading: false, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) setStatus({ loading: false, error: error.message });
      }
    }
    load();
    return () => controller.abort();
  }, [query, pageSize]);

  function apply(filters) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    setStatus({ loading: true, error: '' });
    setQuery({ params: params.toString(), page: 1 });
  }

  function goToPage(nextPage) {
    setStatus({ loading: true, error: '' });
    setQuery((previous) => ({ ...previous, page: nextPage }));
  }

  return { result, status, apply, goToPage };
}
